import { pool } from '../database/connection.js'

// Solo los parámetros con rango se editan; zona_horaria no aparece
export const obtenerConfiguracionRepository = async () => {
  const resultado = await pool.query(
    `SELECT clave, valor, descripcion, minimo::integer AS minimo, maximo::integer AS maximo
     FROM configuracion
     WHERE minimo IS NOT NULL
     ORDER BY clave`
  )
  return resultado.rows
}

// parametros: { clave: valor }. Una sola sentencia: se guardan todos o ninguno.
// El CHECK de la tabla rechaza los valores fuera de rango.
export const editarConfiguracionRepository = async (parametros) => {
  await pool.query(
    `UPDATE configuracion c
     SET valor = p.value, actualizado_en = now()
     FROM jsonb_each($1::jsonb) p
     WHERE c.clave = p.key AND c.minimo IS NOT NULL`,
    [JSON.stringify(parametros)]
  )
}
