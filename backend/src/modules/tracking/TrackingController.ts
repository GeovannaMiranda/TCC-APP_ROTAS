import type { Request, Response } from 'express';
import type { TrackingService } from './TrackingService';
import { customerResponseSchema, trackingTokenSchema } from './tracking.schemas';
import { renderTrackingPage } from './trackingPage';

type TokenRequest = Request<{ token: string }>;

export class TrackingController {
  constructor(private readonly service: TrackingService) {}

  page = (req: TokenRequest, res: Response): void => {
    const valid = trackingTokenSchema.safeParse(req.params.token).success;
    res.status(valid ? 200 : 404).type('html').send(renderTrackingPage(valid));
  };

  status = async (req: TokenRequest, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    res.json(await this.service.getStatus(trackingTokenSchema.parse(req.params.token)));
  };

  respond = async (req: TokenRequest, res: Response): Promise<void> => {
    const token = trackingTokenSchema.parse(req.params.token);
    res.json(await this.service.respond(token, customerResponseSchema.parse(req.body)));
  };
}
