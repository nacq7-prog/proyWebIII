import {
  obtenerCatalogosBD,
  crearCatalogoBD,
  cambiarEstadoCatalogoBD,
} from '../modelos/catalogoModelo.js';

export const listarCatalogos = async (req, res) => {
  try {
    const registros = await obtenerCatalogosBD();
    return res.status(200).json(registros);
  } catch (error) {
    console.error('Error al listar catálogos:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};

export const registrarCatalogo = async (req, res) => {
  try {
    const { tipo, codigo, nombre, activo } = req.body;

    if (!codigo || !nombre) {
      return res
        .status(400)
        .json({ mensaje: 'El código y el nombre son obligatorios.' });
    }

    const creado = await crearCatalogoBD({
      tipo: tipo || 'cuenta',
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      activo: activo ?? 1,
    });

    return res.status(201).json({
      mensaje: 'Catálogo registrado correctamente',
      catalogo: creado,
    });
  } catch (error) {
    console.error('Error al registrar catálogo:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};

export const actualizarEstadoCatalogo = async (req, res) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;
    await cambiarEstadoCatalogoBD(id, activo);
    return res.status(200).json({ mensaje: 'Estado actualizado' });
  } catch (error) {
    console.error('Error al actualizar estado de catálogo:', error);
    return res.status(500).json({ mensaje: error.message });
  }
};