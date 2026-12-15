import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminPage } from './pages/AdminPage'

/** O manual traz o renderizador de markdown junto; só desce quando alguém abre. */
const RulesPage = lazy(() => import('./pages/RulesPage').then((m) => ({ default: m.RulesPage })))
/** O mapa do mundo traz os contornos dos países; só desce quando alguém abre. */
const MundoPage = lazy(() => import('./pages/MundoPage').then((m) => ({ default: m.MundoPage })))
import { Home } from './pages/Home'
import { ScenePage } from './pages/ScenePage'
import { ControlePage } from './pages/ControlePage'
import { TableRoute } from './pages/TableRoute'
import { VozProvider } from './components/voz/VozProvider'
import { PortaoDoMestre } from './components/PortaoDoMestre'
import { AvisoDeVersaoNova } from './components/AvisoDeVersaoNova'

export default function App() {
  return (
    <BrowserRouter>
      {/* A call de voz vive acima das rotas: trocar entre o mapa e a ficha
          não derruba ninguém da sala. */}
      <VozProvider>
      <div className="min-h-screen">
        <AvisoDeVersaoNova />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/t/:code" element={<PortaoDoMestre><TableRoute /></PortaoDoMestre>} />
          <Route path="/t/:code/mapa" element={<PortaoDoMestre><ScenePage /></PortaoDoMestre>} />
          {/* Controle do mestre (tablet/celular): só o mestre passa da porta. */}
          <Route path="/t/:code/controle" element={<PortaoDoMestre><ControlePage /></PortaoDoMestre>} />
          <Route
            path="/t/:code/mundo"
            element={
              <PortaoDoMestre>
                <Suspense fallback={<p className="p-8 text-center text-orange-300/60">Abrindo o mapa do mundo...</p>}>
                  <MundoPage />
                </Suspense>
              </PortaoDoMestre>
            }
          />
          <Route
            path="/regras"
            element={
              <Suspense fallback={<p className="p-8 text-center text-orange-300/60">Abrindo o manual...</p>}>
                <RulesPage />
              </Suspense>
            }
          />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      </VozProvider>
    </BrowserRouter>
  )
}
