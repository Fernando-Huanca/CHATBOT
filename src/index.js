const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("baileys")
const qrcode = require('qrcode-terminal')

//Funcion permite conectar a whatsapp
async function conectarWhatsapp() {
    console.log('Conectando ....')

    const { state, saveCreds } = await useMultiFileAuthState('nombre_usuario')
    // Autenticaion del usuario
    const sock = makeWASocket({
        "auth": state,
    })

    //Realiza la conexion
    sock.ev.on('connection.update', update => {
        const { qr, connection, lastDisconnect } = update

        if (qr) {
            console.log('Escannee codigo QR')
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            const puedeContar = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.statusCode;
            if (puedeContar != DisconnectReason.loggedOut) {
                console.log('Reconectando...')
                conectarWhatsapp()
            } else {
                console.log('Conexion cerrada!!')
            }
        } else if (connection === 'open') {
            console.log('Conexión Exitosa!')
        }
    })

    //guardar la autenticaion del usuario
    sock.ev.on('creds.update', saveCreds);

    //Recibir y enviar mensajes
    sock.ev.on('messages.upsert', async event => {

        const m = event.messages[0];
        const type = event.type;
        const id = m.key.remoteJid; //numero celular
        const nombre = m.pushName; //nombre uusario

        //mensaje del usuario
        const mensaje = m.message?.conversation || m.message?.extendedTextMessage?.text || 'Mensaje no deffinido';

        //para que no entre en bucle
        console.log(mensaje);
        if (type != 'notify' || m.key.fromMe || id.includes('@g.us') || id.includes('@broadcast')) {
            return
        }

        //TIPOS DE MENSAJE
        //lectura de mensajes
        await sock.readMessages([m.key]);

        //efecto de escribiendo
        await sock.sendPresenceUpdate('composing', id);
        //sleep(1000);
        /*
            composing = escribiendo.....
            available = Esta en linea..
            recording = grabando audio...
            unavailable = Desconectado ...
            paused = no
        */

        //enviar mensaje
        await sock.sendMessage(id, { text: `Hola ${nombre} soy un bot, en que te puedo ayudar?` });

        //Mencion a un contacto
        await sock.sendMessage(
            id,
            {
                text: 'Hola @59168166901',
                mentions: ['59168166901@s.whatsapp.net']
            }
        )

        //Enviar ubicacion
        await sock.sendMessage(
            id,
            {
                location: {
                    degreesLatitude: -16.290154,
                    degreesLongitude: -63.588653,
                    address: 'Av 123, calle ABC'
                }
            }
        )

        //Enviar contacto
        const vcard = 'BEGIN:VCARD\n'
            + 'VERSION:3.0\n'
            + 'FN:Carlos Mamani\n' // full name
            + 'ORG:ZySoft;\n' // the organization of the contact
            + 'TEL;type=CELL;type=VOICE;waid=59168166901:+59168166901\n' // WhatsApp ID + phone number
            + 'END:VCARD'

        await sock.sendMessage(
            id,
            {
                contacts: {
                    displayName: 'Carlos Mamani',
                    contacts: [{ vcard }]
                }
            }
        )

        //Reacciones al mensaje
        await sock.sendMessage(
            id,
            {
                react: {
                    text: '🐈', // use an empty string to remove the reaction
                    key: m.key
                }
            }
        )

        await sock.sendMessage(
            id,
            {
                poll: {
                    name: 'Conoces Node.js',
                    values: ['SI', 'NO', 'UN POCO'],
                    selectableCount: 1,
                    toAnnouncementGroup: false // or true
                }
            }
        )

        await sock.sendMessage(
            id,
            {
                text: 'Hola, este es mi github https://github.com/caarlozmlbb/'
            }
        )

        //Envio de imgenes
        await sock.sendMessage(
            id,
            {
                image: {
                    url: './Media/imagen.jpg'
                },
                caption: 'Hola bienvenido'
            }
        )

        await sock.sendMessage(id, { document: { url: "https://www.turnerlibros.com/wp-content/uploads/2021/02/ejemplo.pdf" } })

        await sock.sendMessage(
            id,
            {
                audio: {
                    url: './Media/wow.mp3'
                },
                mimetype: 'audio/mp4'
            }
        )

        await sock.sendMessage(
        id, 
            { 
                video: {
                    url: './Media/ma_gif.mp4'
                },
                caption: 'Este es un video de Baileys',
                ptv: false
            }
        )

        await sock.sendMessage(
        id, 
            { 
                video: {
                    url: './Media/ma_gif.mp4'
                },
                ptv: false
            }
        )

         await sock.sendMessage(
        id, 
            { 
                video: {
                    url: './Media/ma_gif.mp4'
                },
                ptv: true
            }
        )

        await sock.sendMessage(
        id, 
            { 
                video: {
                    url: './Media/ma_gif.mp4'
                },
                gifPlayback: true
            }
        )
    });

}

conectarWhatsapp()
function sleep(ms) {
    return new Promise((res) => setTimeout(res, ms));
}