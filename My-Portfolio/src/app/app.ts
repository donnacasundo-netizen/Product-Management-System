
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';

import { ProductService, Product } from './product.service';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private cdr = inject(ChangeDetectorRef);

  productForm = this.fb.group({
    name: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    quantity: [0, [Validators.required, Validators.min(1)]],
    category: ['', Validators.required],
    description: ['']
  });

  products: Product[] = [];

  editIndex: number | null = null;

  searchTerm = '';
  selectedCategory = '';

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getProducts().subscribe({
      next: (data) => {
        console.log('Products received:', data);

        this.products = data;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load products:', error);
        alert('Unable to load products from the database.');
      }
    });
  }

  saveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const formValue = this.productForm.getRawValue();

    const product: Product = {
      name: (formValue.name || '').trim(),
      price: Number(formValue.price),
      quantity: Number(formValue.quantity),
      category: (formValue.category || '').trim(),
      description: (formValue.description || '').trim()
    };

    if (this.editIndex !== null) {
      const existingProduct = this.products[this.editIndex];

      if (!existingProduct.id) {
        alert('Product ID is missing.');
        return;
      }

      product.id = existingProduct.id;

      this.productService.updateProduct(product).subscribe({
        next: () => {
          this.loadProducts();
          this.cancelEdit();
        },
        error: (error) => {
          console.error('Unable to update product:', error);
          alert('Unable to update product.');
        }
      });

    } else {
      this.productService.addProduct(product).subscribe({
        next: () => {
          this.loadProducts();
          this.resetForm();
        },
        error: (error) => {
          console.error('Unable to add product:', error);
          alert('Unable to add product.');
        }
      });
    }
  }

  editProduct(index: number) {
    const product = this.products[index];

    this.productForm.patchValue({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      category: product.category,
      description: product.description
    });

    this.editIndex = index;
  }

  deleteProduct(index: number) {
    const product = this.products[index];

    if (!product.id) {
      alert('Product ID is missing.');
      return;
    }

    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(product.id).subscribe({
        next: () => {
          if (this.editIndex === index) {
            this.cancelEdit();
          } else if (
            this.editIndex !== null &&
            this.editIndex > index
          ) {
            this.editIndex--;
          }

          this.loadProducts();
        },
        error: (error) => {
          console.error('Unable to delete product:', error);
          alert('Unable to delete product.');
        }
      });
    }
  }

  cancelEdit() {
    this.editIndex = null;
    this.resetForm();
  }

  resetForm() {
    this.productForm.reset({
      name: '',
      price: 0,
      quantity: 0,
      category: '',
      description: ''
    });
  }

  get categories(): string[] {
    return [...new Set(
      this.products.map(product => product.category)
    )].sort();
  }

  get filteredProducts(): { product: Product; index: number }[] {
    const search = this.searchTerm.toLowerCase().trim();

    return this.products
      .map((product, index) => ({ product, index }))
      .filter(item => {
        const product = item.product;

        const matchesSearch =
          product.name.toLowerCase().includes(search) ||
          product.category.toLowerCase().includes(search) ||
          (product.description || '').toLowerCase().includes(search);

        const matchesCategory =
          !this.selectedCategory ||
          product.category === this.selectedCategory;

        return matchesSearch && matchesCategory;
      });
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get totalQuantity(): number {
    return this.products.reduce(
      (total, product) => total + Number(product.quantity), 0
    );
  }

  get totalValue(): number {
    return this.products.reduce(
      (total, product) =>
        total + Number(product.price) * Number(product.quantity), 0
    );
  }
}
