// import { UserInfo } from './../../../helpers/app.interface';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserInfo } from 'src/app/helpers/app.interface';

import { Subscription, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { O_DSYNC } from 'constants';
import { CRYPTO_URL } from 'src/app/helpers/constants';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  loginUrl = `${CRYPTO_URL.LIVE_URL}/queuesmart/login`;

  constructor(
    private http: HttpClient,
  ) { }


  signIn(phoneNumber: string, password: string): Observable<any> {
    const userDetails:any = { phoneNumber, password };
    const params:any = new HttpParams()
            .set('phoneNumber',phoneNumber )
            .set('password', password)

    return this.http.post<any>(this.loginUrl, params) // Using POST instead of GET
      .pipe(
        map((response: any) => {
          // Assuming `response` is of type `UserInfo` coming from the backend
          return response; // Return the response directly
        })
      );
  }


}
