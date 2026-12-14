// Atrapa errores inesperados al dibujar y muestra "Algo salió mal" en lugar de una pantalla en blanco.
import { Component } from 'react';
import { AlgoSalioMal } from '../paginas/errores/PaginasError.jsx';

/**
 * Atrapa cualquier error inesperado al dibujar para que nunca quede la pantalla en blanco.
 * `clave` (la ruta) lo reinicia al cambiar de página.
 */
export default class LimiteErrores extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(anteriores) {
    if (this.state.error && anteriores.clave !== this.props.clave) this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      return this.props.respaldo ? this.props.respaldo(() => this.setState({ error: null })) : <AlgoSalioMal alReintentar={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}
