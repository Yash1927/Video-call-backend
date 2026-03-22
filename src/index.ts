import WebSocket, { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

let senderSocket: null | WebSocket = null
let receiverSocket : null | WebSocket = null
let iceCandidateBuffer: any[] = []


wss.on('connection', (socket)=> {
    socket.on('message', (data:any)=> {
        const message = JSON.parse(data)
        if (message.type === 'sender'){
            senderSocket = socket
        }
        else if (message.type === 'receiver'){
            receiverSocket = socket
            iceCandidateBuffer.forEach(candidate => {
                receiverSocket?.send(JSON.stringify({ type: 'iceCandidate', candidate }))
            })
            iceCandidateBuffer = []
        }
        else if (message.type === 'createOffer'){
            if (socket !== senderSocket){
                return;
            }
            console.log("sending puttar")
            receiverSocket?.send(JSON.stringify({ type: 'createOffer', sdp: message.sdp }))
        }
        else if (message.type === 'createAnswer'){
            if (socket!== receiverSocket){
                return
            }
            console.log('sending answer')
            senderSocket?.send(JSON.stringify({ type: 'createAnswer', sdp: message.sdp }))
        }
         else if (message.type === 'iceCandidate') {
            if (socket === senderSocket) {
                if (receiverSocket) {
                    receiverSocket.send(JSON.stringify({ type: 'iceCandidate', candidate: message.candidate }))
                } else {
                    iceCandidateBuffer.push(message.candidate)
                }
            } else if (socket === receiverSocket) {
                senderSocket?.send(JSON.stringify({ type: 'iceCandidate', candidate: message.candidate }))
            }
        
        }
    })
})

