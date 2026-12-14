export const listarUsuarios = ({ usuarios }) => async (filtros = {}) => usuarios.listar(filtros);
