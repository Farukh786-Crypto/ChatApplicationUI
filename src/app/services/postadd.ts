import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { addPost, Post } from '../models/post';
import { map, Subject } from 'rxjs';
import { PostResponse } from '../models/postresponse';

@Service()
export class Postadd {
    private http = inject(HttpClient);
    private liveFeedSubject = new Subject<Post>();
    liveFeed$ = this.liveFeedSubject.asObservable();
    private getPostUrl = 'http://localhost:7172/api/posts';
    private functionUrl = 'https://chatfunctions20.centralindia-01.azurewebsites.net/api/Function1';
    private localfunctionUrl = 'http://localhost:7172/api/Function1';
    private azuregetPostUrl =
        'https://chatfunctions202.centralindia-01.azurewebsites.net/api/posts';

    // private dbSubject = new Subject<Postadd[]>();
    // dbFeed$ = this.dbSubject.asObservable();

    getFunctionUrl() {
        return this.http.get(this.functionUrl);
    }

    passToFunction(formData: any) {
        return this.http.post(
            this.functionUrl,
            formData
        );
    }

    // get Existing Posts
    getApprovedPosts() {
        return this.http.get<Post[]>(this.azuregetPostUrl);
    }

    sendLiveFeed(post: Post) {
        this.liveFeedSubject.next(post);
    }
}
