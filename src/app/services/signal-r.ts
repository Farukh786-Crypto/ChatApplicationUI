import { inject, Service } from '@angular/core';
import {
    HubConnection,
    HubConnectionBuilder
} from '@microsoft/signalr';
import { Post } from '../models/post';
import { firstValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';


@Service()
export class SignalR {
    private http = inject(HttpClient);
    private hubconnection!: HubConnection;
    private azuresignalRCo = 'https://chatfunctions20.centralindia-01.azurewebsites.net/api/negotiate';
    private localSignalRc = 'http://localhost:7172/api/negotiate';
    private azureJoinUrl = 'https://chatfunctions20260819124103-e5dhg6adcdgyevae.centralindia-01.azurewebsites.net';
    private connectionId!: string;

    async startConnection(): Promise<void> {
        // 1. Ask Azure Function for SignalR connection information
        const connectionInfo = await firstValueFrom(
            this.http.get<any>(
                this.azuresignalRCo
            )
        );


        console.log('SignalR connection info:', connectionInfo);

        // 2. Connect directly to Azure SignalR
        this.hubconnection = new HubConnectionBuilder()
            .withUrl(connectionInfo.url, {
                accessTokenFactory: () => connectionInfo.accessToken
            })
            .withAutomaticReconnect()
            .build();

        // 3. Start connection
        try {

            await this.hubconnection.start();
            this.connectionId = this.hubconnection.connectionId!;
            console.log('Azure SignalR connection established');
            console.log('Connection ID:', this.connectionId);

        } catch (error) {

            console.error('Azure SignalR connection error:', error);
            throw error;

        }
    }

    listenForNewPost(callback: (post: Post) => void): void {
        this.hubconnection.on('newPost', (post: Post) => {
            console.log('New Posts received : ', post);
            callback(post);
        });
    }

    async joinGroup(groupName: string): Promise<void> {
        if (!this.hubconnection) {
            throw new Error('SignalR connection has not be started !')
        }
        const connectionID = this.hubconnection.connectionId;
        if (!connectionID) {
            throw new Error('SignalR connection Id is not available');
        }
        const request = {
            connectionId: connectionID,
            groupName: groupName
        };
        await firstValueFrom(this.http.post(this.azureJoinUrl, request));
        console.log(`Joined Group : ${groupName}`);
    }

    // async sendPost(post: any): Promise<void> {
    //     await this.hubconnection.invoke('SendPost', post);
    // }
}
