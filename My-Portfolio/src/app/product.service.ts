
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id?: number;
  name: string;
  price: number;
  quantity: number;
  category: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost/product-api';

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(
      `${this.apiUrl}/get_products.php`
    );
  }

  addProduct(product: Product): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/add_product.php`,
      product
    );
  }

  updateProduct(product: Product): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/update_product.php`,
      product
    );
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/delete_product.php`,
      { id }
    );
  }
}
