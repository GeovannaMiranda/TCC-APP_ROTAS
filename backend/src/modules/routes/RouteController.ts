import type { Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../../shared/errors/AppError';
import { requireUserId } from '../../shared/http/authenticate';
import type { RouteService } from './RouteService';
import { importRouteSchema, listRoutesSchema, positionSchema, updateStopSchema } from './route.schemas';

export class RouteController {
  constructor(private readonly service: RouteService) {}

  import = async (req: Request, res: Response): Promise<void> => {
    const { fileBase64, fileName, originLat, originLng, criterion, name } = importRouteSchema.parse(req.body);
    const file = req.file
      ? { buffer: req.file.buffer, originalName: req.file.originalname }
      : fileBase64
        ? { buffer: Buffer.from(fileBase64, 'base64'), originalName: fileName ?? 'rota' }
        : undefined;
    if (!file) throw new AppError('Envie o arquivo da rota no campo "file" ou "fileBase64".');
    if (file.buffer.length > env.uploadLimitBytes) throw new AppError('O arquivo excede o limite de 5 MB.', 413);

    const route = await this.service.import({
      userId: requireUserId(req),
      file,
      origin: { lat: originLat, lng: originLng },
      criterion,
      name,
    });
    res.status(201).json(route);
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const { status } = listRoutesSchema.parse(req.query);
    res.json(await this.service.list(requireUserId(req), status));
  };

  show = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.json(await this.service.get(requireUserId(req), req.params.id));
  };

  updateStop = async (req: Request<{ id: string; stopId: string }>, res: Response): Promise<void> => {
    const input = updateStopSchema.parse(req.body);
    res.json(await this.service.updateStop(requireUserId(req), req.params.id, req.params.stopId, input));
  };

  startTracking = async (req: Request<{ id: string; stopId: string }>, res: Response): Promise<void> => {
    const { route, token } = await this.service.startTracking(requireUserId(req), req.params.id, req.params.stopId);
    const baseUrl = env.publicUrl || `${req.protocol}://${req.get('host')}`;
    res.json({ route, trackingUrl: `${baseUrl}/track/${token}` });
  };

  reportLocation = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.service.reportLocation(requireUserId(req), req.params.id, positionSchema.parse(req.body));
    res.status(204).end();
  };

  reoptimize = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const position = positionSchema.parse(req.body);
    res.json(await this.service.reoptimize(requireUserId(req), req.params.id, position));
  };

  finish = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    res.json(await this.service.finish(requireUserId(req), req.params.id));
  };
}
