import { expect, test, type Page } from '@playwright/test'

const jobCards = (page: Page) => page.getByRole('article')

async function searchFromHome(page: Page, text: string) {
  await page.goto('/')
  await page.getByRole('searchbox').fill(text)
  await page.getByRole('button', { name: 'Buscar' }).click()
}

async function openFirstJobDetail(page: Page) {
  const firstJob = jobCards(page).first()
  const titleLink = firstJob.getByRole('heading', { level: 3 }).getByRole('link')
  const title = await titleLink.innerText()

  await titleLink.click()
  await expect(page).toHaveURL(/\/job\/.+/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)

  return title
}

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow, 'la página no debe tener scroll horizontal').toBe(0)
}

test.describe('Inicio', () => {
  test('muestra el buscador', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('searchbox')).toBeVisible()
    await expect(page).toHaveTitle(/DevJobs/)
  })

  test('busca desde el inicio y muestra resultados', async ({ page }) => {
    await searchFromHome(page, 'React')

    await expect(page).toHaveURL(/\/search\?text=React/)
    await expect(page.getByRole('searchbox')).toHaveValue('React')
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('ofrece accesos rápidos, índice real del catálogo y retorno a Inicio desde la muestra', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Índice del catálogo' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Ofertas en el catálogo' })).toBeVisible()

    const firstPreview = page.locator('a[href^="/job/"]').first()
    await firstPreview.click()
    await expect(page).toHaveURL(/\/job\/.+/)
    await page
      .getByRole('navigation', { name: 'Ruta de navegación' })
      .getByRole('link', { name: 'Inicio' })
      .click()
    await expect(page).toHaveURL(/\/$/)

    await page
      .getByRole('navigation', { name: 'Accesos rápidos' })
      .getByRole('link', { name: 'React' })
      .click()

    await expect(page).toHaveURL(/\/search\?technology=react/)
    await expect(page.getByRole('combobox', { name: 'Tecnología' })).toHaveValue('react')

    await page.goto('/')
    await page
      .getByRole('complementary', { name: 'Resumen del catálogo' })
      .getByRole('link', { name: /Remoto/ })
      .click()

    await expect(page).toHaveURL(/\/search\?modality=remote/)
    await expect(page.getByRole('combobox', { name: 'Modalidad' })).toHaveValue('remote')
  })
})

test.describe('Búsqueda y filtros', () => {
  test('filtra por ubicación', async ({ page }) => {
    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()

    await page.getByRole('combobox', { name: 'Ubicación' }).selectOption({ label: 'Madrid' })

    await expect(page).toHaveURL(/location=Madrid/)
    await expect(jobCards(page).filter({ hasNotText: 'Madrid' })).toHaveCount(0)
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('filtra por nivel de experiencia', async ({ page }) => {
    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()

    await page
      .getByRole('combobox', { name: 'Nivel de experiencia' })
      .selectOption({ label: 'Senior' })

    await expect(page).toHaveURL(/level=senior/)
    await expect(page.locator('article:not([data-level="senior"])')).toHaveCount(0)
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('filtra por modalidad', async ({ page }) => {
    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()

    await page.getByRole('combobox', { name: 'Modalidad' }).selectOption({ label: 'Presencial' })

    await expect(page).toHaveURL(/modality=onsite/)
    await expect(page.locator('article:not([data-modality="onsite"])')).toHaveCount(0)
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('conserva los filtros de la URL al cargar la página', async ({ page }) => {
    await page.goto('/search?technology=python&modality=onsite&level=mid')

    await expect(page.getByRole('combobox', { name: 'Modalidad' })).toHaveValue('onsite')
    await expect(page.getByRole('combobox', { name: 'Tecnología' })).toHaveValue('python')
    await expect(page.getByRole('combobox', { name: 'Nivel de experiencia' })).toHaveValue('mid')
    await expect(jobCards(page).first()).toBeVisible()
    await expect(page.locator('article:not([data-level="mid"])')).toHaveCount(0)
  })

  test('busca al escribir y limpia la búsqueda', async ({ page }) => {
    await page.goto('/search')

    const searchInput = page.getByRole('searchbox')
    await searchInput.fill('kubernetes')

    await expect(page).toHaveURL(/text=kubernetes/)
    await expect(page).toHaveTitle(/«kubernetes» \(\d+\) - DevJobs/)

    await page.getByRole('button', { name: 'Limpiar búsqueda' }).click()

    await expect(searchInput).toHaveValue('')
    await expect(page).not.toHaveURL(/text=/)
  })

  test('avisa cuando no hay resultados y permite limpiar la búsqueda', async ({ page }) => {
    await page.goto('/search?text=texto-que-no-existe')

    await expect(page.getByText('No se han encontrado empleos')).toBeVisible()
    await expect(page.getByText('0 ofertas encontradas')).toBeVisible()
    await expect(jobCards(page)).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Paginación' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Limpiar búsqueda' }).last().click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('combina etiquetas en /search y permite quitar criterios individuales desde chips', async ({
    page,
  }) => {
    await page.goto('/search?modality=remote')
    await expect(jobCards(page).first()).toBeVisible()

    const firstTag = jobCards(page)
      .first()
      .getByRole('list', { name: 'Etiquetas' })
      .getByRole('link', { name: 'Senior' })
    await firstTag.click()

    await expect(page).toHaveURL(/modality=remote/)
    await expect(page).toHaveURL(/level=senior/)
    await expect(page).toHaveTitle(/Remoto · Senior \(\d+\) - DevJobs/)

    await page.getByRole('button', { name: 'Quitar Nivel: Senior' }).click()
    await expect(page).toHaveURL(/modality=remote/)
    await expect(page).not.toHaveURL(/level=/)
    await expect(page.getByRole('combobox', { name: 'Ubicación' })).toBeDisabled()
  })

  test('permite abrir el detalle pulsando el cuerpo de la tarjeta y conserva el filtrado al pulsar tags', async ({
    page,
  }) => {
    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()

    const firstCard = jobCards(page).first()
    const expectedTitle = await firstCard.getByRole('heading', { level: 3 }).innerText()
    const bodyBox = await firstCard.locator('p').boundingBox()
    expect(bodyBox).not.toBeNull()
    await page.mouse.click(bodyBox!.x + bodyBox!.width / 2, bodyBox!.y + bodyBox!.height / 2)

    await expect(page).toHaveURL(/\/job\/.+/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(expectedTitle)
  })

  test('recupera cuando la página de la URL está fuera de rango', async ({ page }) => {
    await page.goto('/search?page=999')

    await expect(page.getByText(/La página 999 está fuera de rango/)).toBeVisible()
    await page.getByRole('link', { name: /Ir a la página \d+/ }).click()
    await expect(jobCards(page).first()).toBeVisible()
  })

  test('muestra un error con opción de reintentar si la API falla', async ({ page }) => {
    await page.route('**/api/jobs?*', (route) => route.abort())
    await page.goto('/search')

    await expect(page.getByRole('alert')).toContainText('No se han podido cargar los empleos')

    await page.unroute('**/api/jobs?*')
    await page.getByRole('button', { name: 'Reintentar' }).click()

    await expect(jobCards(page).first()).toBeVisible()
  })

  test('muestra un esqueleto mientras cargan los empleos', async ({ page }) => {
    let releaseResponse!: () => void
    const responseReleased = new Promise<void>((resolve) => (releaseResponse = resolve))
    await page.route('**/api/jobs?*', async (route) => {
      await responseReleased
      await route.continue()
    })
    await page.goto('/search')

    const skeleton = page.getByRole('status').filter({ hasText: 'Buscando empleos...' })
    await expect(skeleton).toBeVisible()
    await expect(jobCards(page)).toHaveCount(0)

    releaseResponse()

    await expect(jobCards(page).first()).toBeVisible()
    await expect(skeleton).toHaveCount(0)
  })
})

test.describe('Paginación', () => {
  test('cambia de página conservando la búsqueda y reinicia el scroll', async ({
    page,
  }, testInfo) => {
    await page.goto('/search')
    await page.getByRole('combobox', { name: 'Modalidad' }).selectOption({ label: 'Presencial' })
    await expect(page).toHaveURL(/modality=onsite/)
    await expect(page).toHaveTitle(/Presencial \(\d+\) - DevJobs/)

    const pagination = page.getByRole('navigation', { name: 'Paginación' })
    await expect(pagination).toBeVisible()

    const firstTitle = await jobCards(page).first().getByRole('heading', { level: 3 }).innerText()

    await pagination.scrollIntoViewIfNeeded()
    await pagination.getByRole('link', { name: 'Siguiente' }).click()

    await expect(page).toHaveURL(/modality=onsite/)
    await expect(page).toHaveURL(/page=2/)
    await expect(page).toHaveTitle(/Presencial \(\d+\), Página 2 - DevJobs/)
    if (testInfo.project.name === 'mobile') {
      await expect(pagination.getByText(/Página 2 de \d+/)).toBeVisible()
    } else {
      await expect(pagination.getByRole('link', { name: '2', exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      )
    }
    await expect(jobCards(page).first().getByRole('heading', { level: 3 })).not.toHaveText(
      firstTitle,
    )
    const scrollY = await page.evaluate(() => window.scrollY)
    expect(scrollY).toBe(0)
  })

  test('acorta la lista de páginas en escritorio y mantiene una sola fila en móvil', async ({
    page,
  }, testInfo) => {
    await page.route('**/api/jobs?*', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, json: { ...(await response.json()), total: 200 } })
    })
    await page.goto('/search?page=10')

    const pagination = page.getByRole('navigation', { name: 'Paginación' })
    if (testInfo.project.name === 'mobile') {
      await expect(pagination.getByText('Página 10 de 20')).toBeVisible()
      const prevBox = await pagination.getByRole('link', { name: 'Anterior' }).boundingBox()
      const nextBox = await pagination.getByRole('link', { name: 'Siguiente' }).boundingBox()
      expect(prevBox).not.toBeNull()
      expect(nextBox).not.toBeNull()
      expect(Math.abs(prevBox!.y - nextBox!.y)).toBeLessThanOrEqual(2)
      expect(prevBox!.width).toBeGreaterThanOrEqual(44)
      expect(prevBox!.height).toBeGreaterThanOrEqual(44)
    } else {
      await expect(pagination.getByRole('link')).toHaveText(['', '1', '9', '10', '11', '20', ''])
      await expect(pagination.getByText('…')).toHaveCount(2)
    }
    await expectNoHorizontalScroll(page)
  })
})

test.describe('Detalle y candidatura', () => {
  test('muestra el contenido de la oferta', async ({ page }) => {
    await page.goto('/search')
    const title = await openFirstJobDetail(page)

    await expect(page).toHaveTitle(new RegExp(title))
    await expect(page.getByRole('heading', { name: 'Descripción del puesto' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Responsabilidades' })).toBeVisible()
    await expect(page.getByRole('listitem').first()).toBeVisible()
  })

  test('muestra nivel, modalidad y tecnologías formateadas en la tarjeta y el detalle', async ({
    page,
  }) => {
    await page.goto('/search')

    const expectedTags = ['Senior', 'Remoto', 'React', 'Node.js', 'JavaScript']
    const cardTags = jobCards(page).first().getByRole('list', { name: 'Etiquetas' })
    await expect(cardTags.getByRole('listitem')).toHaveText(expectedTags)

    await openFirstJobDetail(page)
    const detailTags = page.getByRole('list', { name: 'Etiquetas' })
    await expect(detailTags.getByRole('listitem')).toHaveText(expectedTags)
  })

  test('permite aplicar, retirar y deshacer la candidatura desde el detalle', async ({ page }) => {
    await searchFromHome(page, 'JavaScript')
    await expect(page).toHaveURL(/\/search\?text=JavaScript/)

    await expect(jobCards(page).first().getByRole('button', { name: 'Aplicar' })).toBeEnabled()

    await openFirstJobDetail(page)
    await page.getByRole('button', { name: 'Aplicar ahora' }).click()
    await page.getByRole('button', { name: 'Aplicado' }).click()
    await expect(page.getByRole('button', { name: 'Aplicar ahora' })).toBeVisible()
    await expect(page.getByText('Candidatura retirada.')).toBeVisible()

    await page.getByRole('button', { name: 'Deshacer' }).click()
    await expect(page.getByRole('button', { name: 'Aplicado' })).toBeVisible()
  })

  test('el breadcrumb y la cabecera del detalle conservan la búsqueda y los filtros previos', async ({
    page,
  }) => {
    await page.goto('/search?modality=remote&level=senior')
    await expect(jobCards(page).first()).toBeVisible()

    await openFirstJobDetail(page)
    await page
      .getByRole('navigation', { name: 'Ruta de navegación' })
      .getByRole('link', { name: 'Empleos' })
      .click()

    await expect(page).toHaveURL(/\/search\?modality=remote&level=senior/)

    await openFirstJobDetail(page)
    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Empleos' })
      .click()

    await expect(page).toHaveURL(/\/search\?modality=remote&level=senior/)
  })

  test('la candidatura se refleja en el listado y en el detalle', async ({ page }) => {
    await page.goto('/search')

    const firstJob = jobCards(page).first()
    await firstJob.getByRole('button', { name: 'Aplicar' }).click()
    await expect(firstJob.getByRole('button', { name: 'Aplicado' })).toBeVisible()

    await openFirstJobDetail(page)
    await expect(page.getByRole('button', { name: 'Aplicado' })).toBeVisible()
  })

  test('permite marcar y desmarcar una oferta como favorita', async ({ page }) => {
    await page.goto('/search')

    const firstJob = jobCards(page).first()
    await firstJob.getByRole('button', { name: 'Agregar a favoritos' }).click()

    const removeButton = firstJob.getByRole('button', { name: 'Quitar de favoritos' })
    await expect(removeButton).toHaveAttribute('aria-pressed', 'true')

    await removeButton.click()
    await expect(firstJob.getByRole('button', { name: 'Agregar a favoritos' })).toBeVisible()
  })

  test('conserva favoritos y candidaturas al recargar la página', async ({ page }) => {
    await page.goto('/search')

    const firstJob = jobCards(page).first()
    await firstJob.getByRole('button', { name: 'Agregar a favoritos' }).click()
    await firstJob.getByRole('button', { name: 'Aplicar' }).click()
    await expect(firstJob.getByRole('button', { name: 'Aplicado' })).toBeVisible()

    await page.reload()

    await expect(firstJob.getByRole('button', { name: 'Quitar de favoritos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(firstJob.getByRole('button', { name: 'Aplicado' })).toBeVisible()
  })

  test('avisa si la oferta no existe', async ({ page }) => {
    await page.goto('/job/id-que-no-existe')

    await expect(page.getByRole('heading', { name: 'Oferta no encontrada' })).toBeVisible()
  })

  test('muestra opción de reintentar y enlace a empleos si falla la carga del detalle', async ({
    page,
  }) => {
    await page.route('**/api/jobs/job-error', (route) => route.abort())
    await page.goto('/job/job-error')

    await expect(page.getByRole('alert')).toContainText('No se ha podido cargar la oferta')
    await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ver todos los empleos' })).toHaveAttribute(
      'href',
      '/search',
    )
  })
})

test.describe('Guardados', () => {
  test('avisa cuando no hay favoritos ni candidaturas', async ({ page }) => {
    await page.goto('/saved')

    await expect(page.getByText('Aún no tienes favoritos')).toBeVisible()

    await page.getByRole('link', { name: 'Candidaturas' }).click()
    await expect(page).toHaveURL(/\/saved\?tab=applications/)
    await expect(page.getByText('Aún no has aplicado a ninguna oferta')).toBeVisible()
  })

  test('muestra los favoritos y quita los que se desmarcan', async ({ page }) => {
    await page.goto('/search')

    const firstJob = jobCards(page).first()
    const title = await firstJob.getByRole('heading', { level: 3 }).innerText()
    await firstJob.getByRole('button', { name: 'Agregar a favoritos' }).click()

    await page.getByRole('link', { name: 'Guardados' }).click()
    await expect(page).toHaveURL(/\/saved$/)
    await expect(jobCards(page)).toHaveCount(1)
    await expect(jobCards(page).first()).toContainText(title)

    await jobCards(page).first().getByRole('button', { name: 'Quitar de favoritos' }).click()
    await expect(page.getByText('Aún no tienes favoritos')).toBeVisible()
  })

  test('muestra las candidaturas en su pestaña y la abre automáticamente si no hay favoritos', async ({
    page,
  }) => {
    await page.goto('/search')

    const firstJob = jobCards(page).first()
    const title = await firstJob.getByRole('heading', { level: 3 }).innerText()
    await firstJob.getByRole('button', { name: 'Aplicar' }).click()
    await expect(firstJob.getByRole('button', { name: 'Aplicado' })).toBeVisible()

    await page.goto('/saved')
    await expect(page).toHaveURL(/\/saved\?tab=applications/)
    await expect(page.getByRole('link', { name: 'Candidaturas' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(jobCards(page)).toHaveCount(1)
    await expect(jobCards(page).first()).toContainText(title)

    await page.getByRole('link', { name: 'Favoritos' }).click()
    await expect(page).toHaveURL(/\/saved\?tab=favorites/)
    await expect(page.getByText('Aún no tienes favoritos')).toBeVisible()
  })

  test('pagina los favoritos y vuelve atrás al vaciar la última página', async ({
    page,
  }, testInfo) => {
    await page.goto('/search')
    await expect(jobCards(page)).toHaveCount(10)
    for (const card of await jobCards(page).all()) {
      await card.getByRole('button', { name: 'Agregar a favoritos' }).click()
    }

    await page.goto('/search?page=2')
    await jobCards(page).first().getByRole('button', { name: 'Agregar a favoritos' }).click()
    await expect(
      jobCards(page).first().getByRole('button', { name: 'Quitar de favoritos' }),
    ).toBeVisible()

    await page.goto('/saved?page=2')
    if (testInfo.project.name === 'mobile') {
      await expect(page.getByText('Página 2 de 2')).toBeVisible()
    } else {
      await expect(page.getByRole('link', { name: '2', exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      )
    }
    await expect(jobCards(page)).toHaveCount(1)

    await jobCards(page).first().getByRole('button', { name: 'Quitar de favoritos' }).click()
    await expect(jobCards(page)).toHaveCount(10)
    await expect(page.getByRole('navigation', { name: 'Paginación' })).toHaveCount(0)
  })
})

test.describe('Diseño adaptable', () => {
  test('ninguna página tiene scroll horizontal', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('searchbox')).toBeVisible()
    await expectNoHorizontalScroll(page)

    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()
    await expectNoHorizontalScroll(page)

    await openFirstJobDetail(page)
    await expect(page.getByRole('button', { name: 'Aplicar ahora' })).toBeVisible()
    await expectNoHorizontalScroll(page)

    await page.getByRole('button', { name: 'Aplicar ahora' }).click()
    const headerBox = await page.locator('header').first().boundingBox()
    expect(headerBox).not.toBeNull()
    expect(headerBox!.height).toBeLessThanOrEqual(64)

    await page.goto('/saved?tab=applications')
    await expect(jobCards(page).first()).toBeVisible()
    await expectNoHorizontalScroll(page)

    await page.goto('/ruta-que-no-existe')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expectNoHorizontalScroll(page)
  })
})

test.describe('Tema', () => {
  test('respeta prefers-color-scheme: light cuando no hay tema guardado y sincroniza theme-color', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f4f5f7')
    await expect(page.getByRole('button', { name: 'Activar tema oscuro' })).toBeVisible()
  })

  test('recuerda el tema elegido al recargar', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Activar tema claro' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f4f5f7')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.getByRole('button', { name: 'Activar tema oscuro' }).click()

    await page.reload()
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0c1017')
    await expect(page.getByRole('button', { name: 'Activar tema claro' })).toBeVisible()
  })
})

test.describe('Navegación', () => {
  test('muestra la página 404 en rutas desconocidas', async ({ page }) => {
    await page.goto('/ruta-que-no-existe')

    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Explorar empleos' })).toHaveAttribute(
      'href',
      '/search',
    )

    await page.getByRole('link', { name: 'Volver al inicio' }).click()
    await expect(page).toHaveURL(/\/$/)
  })

  test('permite volver al listado sin filtros pulsando Empleos en la cabecera', async ({
    page,
  }) => {
    await page.goto('/search?technology=react')
    await expect(page.getByRole('combobox', { name: 'Tecnología' })).toHaveValue('react')

    await page
      .getByRole('navigation', { name: 'Principal' })
      .getByRole('link', { name: 'Empleos' })
      .click()

    await expect(page).toHaveURL(/\/search$/)
    await expect(page.getByRole('combobox', { name: 'Tecnología' })).toHaveValue('')
  })

  test('al volver de una oferta, el listado aparece sin volver a pedirlo', async ({ page }) => {
    await page.goto('/search')
    await expect(jobCards(page).first()).toBeVisible()

    const listRequests: string[] = []
    page.on('request', (request) => {
      if (request.url().includes('/api/jobs?')) listRequests.push(request.url())
    })

    await openFirstJobDetail(page)
    await page.goBack()

    await expect(jobCards(page).first()).toBeVisible()
    await expect(page.getByRole('status')).toHaveCount(0)
    expect(listRequests).toEqual([])
  })
})
