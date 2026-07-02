import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

/**
 * Filtre global : uniformise le format d'erreur renvoyé par l'API,
 * quelle que soit la source (HttpException NestJS, erreur Prisma, erreur inattendue).
 *
 * Format de réponse :
 * { statusCode, message, error, path, timestamp }
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Erreur interne du serveur';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const r = res as Record<string, unknown>;
        message = (r.message as string | string[]) ?? exception.message;
        error = (r.error as string) ?? error;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      // Erreurs Prisma courantes traduites en réponses HTTP explicites
      switch (exception.code) {
        case 'P2025': // Enregistrement non trouvé
          status = HttpStatus.NOT_FOUND;
          message = 'Ressource introuvable';
          error = 'Not Found';
          break;
        case 'P2002': // Contrainte unique violée
          status = HttpStatus.CONFLICT;
          message = 'Cette ressource existe déjà (contrainte unique)';
          error = 'Conflict';
          break;
        case 'P2003': // Contrainte de clé étrangère
          status = HttpStatus.BAD_REQUEST;
          message = 'Référence invalide (clé étrangère)';
          error = 'Bad Request';
          break;
        default:
          status = HttpStatus.BAD_REQUEST;
          message = `Erreur de base de données (${exception.code})`;
          error = 'Bad Request';
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    this.logger.error(
      `${request.method} ${request.url} -> ${status} : ${JSON.stringify(message)}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json({
      statusCode: status,
      message,
      error,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
