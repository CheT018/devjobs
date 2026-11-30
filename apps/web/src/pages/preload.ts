export const importDetailPage = () => import('./Detail')

// Los enlaces de las tarjetas la llaman al pasar el ratón, tocarlos o enfocarlos: así el clic
// no espera a que llegue el código de la página. Si falla (por ejemplo, sin conexión), el clic
// lo vuelve a intentar.
export function preloadDetailPage() {
  importDetailPage().catch(() => {})
}
