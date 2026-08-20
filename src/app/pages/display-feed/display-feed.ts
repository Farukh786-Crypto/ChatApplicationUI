import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Postadd } from '../../services/postadd';
import { Post } from '../../models/post';
import { ScrollerModule } from 'primeng/scroller';
import { SignalR } from '../../services/signal-r';

@Component({
  selector: 'app-display-feed',
  imports: [
    CommonModule,
    ScrollerModule
  ],
  templateUrl: './display-feed.html',
  styleUrl: './display-feed.scss',
})
export class DisplayFeed implements OnInit {

  private getPost = inject(Postadd);
  private signalRService = inject(SignalR);

  public postData = signal<Post[]>([]);
  readonly totalRecords = signal(0);

  public loading = false;

  async ngOnInit(): Promise<void> {

    await this.loadFeed();

  }

  async loadFeed(): Promise<void> {

    // --------------------------------
    // 1. Load existing posts from MySQL
    // --------------------------------

    this.getPost.getApprovedPosts().subscribe({

      next: (posts: Post[]) => {

        console.log('Existing posts from MySQL:', posts);

        this.postData.set(posts);
        this.totalRecords.set(posts.length);

      },

      error: (err) => {

        console.error('Error loading posts:', err);

      }

    });


    // --------------------------------
    // 2. Connect to Azure SignalR
    // --------------------------------

    await this.signalRService.startConnection();
    await this.signalRService.joinGroup('russia-ukraine');

    // --------------------------------
    // 3. Listen for NEW live posts
    // --------------------------------

    this.signalRService.listenForNewPost((post: Post) => {

      console.log('Live Post:', post);

      this.postData.update(posts => [
        post,
        ...posts
      ]);

      this.totalRecords.update(
        total => total + 1
      );

    });

  }

}