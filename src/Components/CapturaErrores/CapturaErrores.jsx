import { Component } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/solid";
import { Simbolo } from "../Logo/Logo.jsx";

// Red de seguridad de toda la aplicación.
//
// Si una vista falla al dibujarse, React desmonta todo y deja la pantalla en
// blanco, sin más salida que cerrar la app. Esto atrapa el fallo y ofrece
// recargar. Tiene que ser un componente de clase: React no tiene un hook para
// capturar errores de dibujado.
//
// Va montado en main.jsx por fuera de AuthProvider y del router, así que no
// puede usar useAuth ni useNavigate: navega con window.location.
export default class CapturaErrores extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Fallo al dibujar la pantalla:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-svh flex items-center justify-center px-4 bg-linear-to-b from-app-fondo-1 to-app-fondo-2">
        <div className="w-full max-w-md bg-app-tarjeta border border-app-tarjeta-borde shadow-xl p-6 text-center space-y-4">
          {/* El símbolo apagado: «se fue la luz», sin asustar a nadie */}
          <Simbolo alt="" className="mx-auto h-16 w-16 grayscale brightness-75 opacity-60" />

          <h1 className="text-2xl font-bold text-app-acento">
            La pantalla se apagó un momento
          </h1>

          <p className="text-app-muted">
            La pantalla tuvo un problema. Lo que estaba en la proyección no se
            ha perdido: recarga para seguir.
          </p>

          <div className="flex flex-col gap-2">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-2 bg-app-acento text-app-sobre-color py-2.5 rounded-lg font-semibold hover:bg-app-acento/90 transition"
            >
              <ArrowPathIcon className="w-5 h-5" />
              Recargar
            </button>

            <button
              onClick={() => window.location.assign("/ViewSelector")}
              className="py-2.5 rounded-lg font-semibold text-app-muted border border-app-tarjeta-borde hover:bg-app-fondo-2 transition"
            >
              Ir al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }
}
