import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Postadd } from '../../services/postadd';

@Component({
  selector: 'app-add-content',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-content.html',
  styleUrl: './add-content.scss',
})
export class AddContent {
  private fb = inject(FormBuilder);
  private contentService = inject(Postadd);

  addForm = this.fb.group({
    displayName: ['', Validators.required],
    country: ['', Validators.required],
    conflictZone: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(3)]],
    consent: [false, Validators.requiredTrue]
  })


  onSubmit(): void {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }

    const formData = this.addForm.getRawValue();

    this.contentService.passToFunction(formData).subscribe({

      next: (res: any) => {
        debugger
        console.log('Azure Function Response:', res);
        if (res?.success == true && res?.approved == true && res?.post) {
          //this.saveApprovedPost(res.post);
        }
        else {
          console.log('Post was not approved. Not Saving');
        }
      },

      error: (err: any) => {
        debugger
        console.error('Azure Function Error:', err);
      },

      complete: () => {
        console.log('Request completed!!');
      }

    });

    console.log('Form Data:', formData);
  }

  // private saveApprovedPost(post: Postadd): void {
  //   // Get Existing posts
  //   const storePost: Postadd[] = JSON.parse(localStorage.getItem('livePosts') || '[]');
  //   // add new posts at beginnning
  //   storePost.unshift(post);
  //   // save to localstorage
  //   localStorage.setItem('livePosts', JSON.stringify(storePost));

  //   console.log('Approved post saved to localstorage', post);
  // }
}
