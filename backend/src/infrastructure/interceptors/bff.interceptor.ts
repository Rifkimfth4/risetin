import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class BffInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    // Baca header dari client
    const clientType = request.headers['x-client-type']; 

    return next.handle().pipe(
      map((response) => {
        // Pastikan response punya struktur { success: true, data: [...] }
        if (response && response.data && Array.isArray(response.data)) {
          
          if (clientType === 'mobile') {
            // 📱 MOBILE: Data Ringkas (Hemat Bandwidth)
            response.data = response.data.map((item: any) => ({
              id: item.id,
              title: item.title,
              status: item.status,
              updatedAt: item.updatedAt,
            }));
          } 
          // else WEB: Data Detail (Default, return apa adanya)
        }
        return response;
      }),
    );
  }
}