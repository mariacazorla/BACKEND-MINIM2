import { NextFunction, Request, Response } from 'express';
import ActivityService from '../services/ActivityService';

// Las actividades del mapa. Quien crea o edita es siempre req.user; borrar pide RequireRole('admin')
// en la ruta. Aqui se decide el codigo HTTP de cada caso.

// GET /activities: todas las actividades, para el mapa
const readAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const activities = await ActivityService.getActivities();

        res.status(200).json({ activities });
    } catch (error) {
        next(error);
    }
};

// GET /activities/:activityId: una actividad entera
const readOne = async (req: Request<{ activityId: string }>, res: Response, next: NextFunction) => {
    try {
        const activity = await ActivityService.getActivityById(req.params.activityId);

        if (activity) {
            res.status(200).json({ activity });
        } else {
            res.status(404).json({ message: 'not found' });
        }
    } catch (error) {
        next(error);
    }
};

// POST /activities: recomendar un sitio
const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await ActivityService.createActivity(req.user!.id, req.body);

        if ('activity' in result) {
            res.status(201).json({ activity: result.activity });
        } else {
            // date-not-yours: la cita no es del usuario
            res.status(422).json({ message: 'Esa cita no es tuya' });
        }
    } catch (error) {
        next(error);
    }
};

// PUT /activities/:activityId: editar una actividad propia
const update = async (req: Request<{ activityId: string }>, res: Response, next: NextFunction) => {
    try {
        const result = await ActivityService.updateActivity(req.params.activityId, req.user!.id, req.body);

        if ('activity' in result) {
            res.status(200).json({ activity: result.activity });
        } else if (result.error === 'not-found') {
            res.status(404).json({ message: 'not found' });
        } else if (result.error === 'not-owner') {
            // Existe, pero no es mia: 403
            res.status(403).json({ message: 'Solo puede editarla quien la ha creado' });
        } else {
            res.status(422).json({ message: 'Esa cita no es tuya' });
        }
    } catch (error) {
        next(error);
    }
};

// DELETE /activities/:activityId: borrar una actividad (solo admin)
const remove = async (req: Request<{ activityId: string }>, res: Response, next: NextFunction) => {
    try {
        const activity = await ActivityService.deleteActivity(req.params.activityId);

        if (activity) {
            // 204: se ha borrado y no hay nada que devolver
            res.status(204).send();
        } else {
            res.status(404).json({ message: 'not found' });
        }
    } catch (error) {
        next(error);
    }
};

export default { readAll, readOne, create, update, remove };
