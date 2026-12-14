import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import authRutas from './rutas/authRutas.js';
import solicitudRutas from './rutas/solicitudRutas.js';
import reembolsoRutas from './rutas/reembolsoRutas.js';
import catalogoRutas from './rutas/catalogoRutas.js';

const app = express();

app.use(cors());
app.use(express.json());

const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'API SGC - ONG',
    version: '1.0.0',
    description:
      'Documentación de la API del Sistema de Gestión Contable para ONG (autenticación, solicitudes, reembolsos y catálogos).',
  },
  servers: [
    {
      url: 'http://localhost:3001',
      description: 'Servidor local de desarrollo',
    },
  ],
  paths: {
    '/api/auth/login': {
      post: {
        summary: 'Iniciar sesión',
        tags: ['Autenticación'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  correo: { type: 'string', example: 'usuario@ong.org' },
                  password: { type: 'string', example: '123456' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Ingreso exitoso' },
          401: { description: 'Credenciales inválidas' },
          423: { description: 'Usuario bloqueado temporalmente' },
        },
      },
    },
    '/api/solicitudes': {
      get: {
        summary: 'Listar solicitudes',
        tags: ['Solicitudes'],
        responses: {
          200: { description: 'Lista de solicitudes' },
        },
      },
      post: {
        summary: 'Crear una solicitud',
        tags: ['Solicitudes'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  codigo: { type: 'string', example: 'SOL-001' },
                  motivo: { type: 'string', example: 'Compra de materiales' },
                  monto: { type: 'number', example: 150.0 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Solicitud creada' },
        },
      },
    },
    '/api/reembolsos': {
      get: {
        summary: 'Listar reembolsos',
        tags: ['Reembolsos'],
        responses: {
          200: { description: 'Lista de reembolsos' },
        },
      },
      post: {
        summary: 'Registrar un reembolso con sus ítems',
        tags: ['Reembolsos'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  observacion: { type: 'string', example: 'Viáticos de campo' },
                  total: { type: 'number', example: 200.0 },
                  items: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Reembolso registrado' },
        },
      },
    },
    '/api/catalogos': {
      get: {
        summary: 'Listar cuentas y catálogos',
        tags: ['Catálogos'],
        responses: {
          200: { description: 'Lista de catálogos' },
        },
      },
      post: {
        summary: 'Crear una cuenta en el catálogo',
        tags: ['Catálogos'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  tipo: { type: 'string', example: 'cuenta' },
                  codigo: { type: 'string', example: '5106' },
                  nombre: { type: 'string', example: '5106 - Capacitación' },
                  activo: { type: 'integer', example: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Catálogo creado' },
        },
      },
    },
  },
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRutas);
app.use('/api/solicitudes', solicitudRutas);
app.use('/api/reembolsos', reembolsoRutas);
app.use('/api/catalogos', catalogoRutas);

const PUERTO = 3001;
app.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}`);
  console.log(`Swagger disponible en http://localhost:${PUERTO}/api-docs`);
});