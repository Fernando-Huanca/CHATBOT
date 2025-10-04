const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("baileys");
const qrcode = require('qrcode-terminal')

//Funcion permite conectar a whatsapp
async function contectarWhatsapp(){
    console.log('Conectando...');

    const {state, saveCreds} = await useMultiFileAuthState('nombre_usuario')
    // Autenticacion del usuario
    const sock = makeWASocket({
        'auth': state
    })

    //Reliza la conexion
    sock.ev.on('connection.update', update => {
        const {qr, connection, lastDisconnect} = update
        if(qr){
            console.log('Escanee codigo QR');
            qrcode.generate(qr, {small:true});
        }

        if(connection === 'close'){
            const puedeConectar = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.statusCode;
            if(puedeConectar != DisconnectReason.loggedOut){
                console.log('Reconectando...');
                contectarWhatsapp()
            } else{
                console.log('Conexión cerrada!!!');
            }
        }else if(connection === 'open'){
            console.log('Conexión Exitosa!!!');
        }

    })


    // guardar la autenticación del usuario
    sock.ev.on('creds.update', saveCreds);

    //Recibir mensajes
    sock.ev.on('messages.upsert', async event => {
        console.log(event.messages[0]);
        const m = event.messages[0];
        const type = event.type;

        const id = m.key.remoteJid; //numero celular
        const nombre = m.pushName; //nombre usuario

        const mensaje = m.message?.conversation || m.message?.extendedTextMessage?.text || 'Mnesaje no definido';

        if(type != 'notify' || m.key.fromMe || id.includes('@g.us') || id.includes('@broadcast') ){
            return
        }
        

        //enviar mensaje
        await sock.sendMessage(id, {text: 'Hola soy un bot, en que te puedo ayudar?'});
    });
}

contectarWhatsapp();