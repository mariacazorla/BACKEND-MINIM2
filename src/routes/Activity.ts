import express from 'express';

import controller from '../controllers/Activity';

import { Schemas, ValidateId, ValidateJoi } from '../middleware/Joi';
import { RequireRole } from '../middleware/RequireRole';
import { VerifyToken } from '../middleware/VerifyToken';

// Rutas de las actividades del mapa. Todas piden estar logueado (VerifyToken). Verlas y crearlas lo
// puede hacer cualquiera; editar, solo quien la creó (lo comprueba el service); borrar, solo el admin.
const router = express.Router();

/**
 * @openapi
 * /activities:
 *   get:
 *     tags: [Activities]
 *     summary: Todas las actividades, para el mapa
 *     description: Sin paginar, porque el mapa necesita todos los marcadores. Cada una llega con el nombre de quien la recomienda.
 *     responses:
 *       200: { $ref: '#/components/responses/ActivityList' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */

// La lista para el mapa
router.get('/', VerifyToken, controller.readAll);

/**
 * @openapi
 * /activities/{activityId}:
 *   get:
 *     tags: [Activities]
 *     summary: Devuelve una actividad entera
 *     description: Con quien la recomienda y los comentarios.
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema: { type: string, pattern: '^[0-9a-fA-F]{24}$' }
 *     responses:
 *       200: { $ref: '#/components/responses/ActivityOne' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */

// Una actividad
router.get('/:activityId', VerifyToken, ValidateId('activityId'), controller.readOne);

/**
 * @openapi
 * /activities:
 *   post:
 *     tags: [Activities]
 *     summary: Recomendar un sitio
 *     description: >
 *       La puede crear cualquier usuario. Quien la crea sale del token. Si se manda `cita`, tiene que ser
 *       un Date del usuario.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ActivityInput' }
 *     responses:
 *       201: { $ref: '#/components/responses/ActivityOne' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       422: { $ref: '#/components/responses/Unprocessable' }
 */

// Crear una actividad
router.post('/', VerifyToken, ValidateJoi(Schemas.activity.create), controller.create);

/**
 * @openapi
 * /activities/{activityId}:
 *   put:
 *     tags: [Activities]
 *     summary: Edita una actividad (solo quien la creó)
 *     description: Se cambia solo lo que llega. Quien la creó no se puede cambiar.
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema: { type: string, pattern: '^[0-9a-fA-F]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ActivityUpdateInput' }
 *     responses:
 *       200: { $ref: '#/components/responses/ActivityOne' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       422: { $ref: '#/components/responses/Unprocessable' }
 */

// Editar una actividad propia
router.put('/:activityId', VerifyToken, ValidateId('activityId'), ValidateJoi(Schemas.activity.update), controller.update);

/**
 * @openapi
 * /activities/{activityId}:
 *   delete:
 *     tags: [Activities]
 *     summary: Borra una actividad (solo admin)
 *     parameters:
 *       - in: path
 *         name: activityId
 *         required: true
 *         schema: { type: string, pattern: '^[0-9a-fA-F]{24}$' }
 *     responses:
 *       204: { description: Borrada }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 */

// Borrar una actividad
router.delete('/:activityId', VerifyToken, RequireRole('admin'), ValidateId('activityId'), controller.remove);

export = router;
