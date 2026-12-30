import type { AppLocale } from "@/i18n/routing";

// Centro de Ayuda (/help). Los nombres de botones y secciones tienen que
// coincidir con los de la app en cada idioma (messages/*.json).

export type HelpGroup = { title: string; items: { id: string; q: string; a: string[] }[] };

export const HELP: Record<AppLocale, { eyebrow: string; title: string; subtitle: string; contactTitle: string; contactText: string; contactButton: string; groups: HelpGroup[] }> = {
  es: {
    eyebrow: "Centro de Ayuda",
    title: "¿Cómo te ayudamos?",
    subtitle: "Respuestas cortas a lo que más se pregunta.",
    contactTitle: "¿No encontraste lo que buscabas?",
    contactText: "Escribinos y te respondemos personalmente.",
    contactButton: "Escribinos",
    groups: [
      { title: "Primeros pasos", items: [
        { id: "first-machine", q: "¿Cómo cargo mi primera máquina?", a: [
          "Creá tu cuenta y, en el panel, tocá \"Agregar Equipo\" y después \"Equipo Nuevo\".",
          "Con el tipo, la marca y el modelo alcanza para empezar. La foto, el VIN y la patente los podés sumar más tarde. Al guardarla, la máquina ya tiene su código QR." ] },
        { id: "found-sticker", q: "Tengo un sticker de MaintlyQR sin usar. ¿Qué hago?", a: [
          "Escanealo con la cámara del celular. Si no tiene ninguna máquina asignada, la página te ofrece asignarle la tuya." ] },
        { id: "free", q: "¿Es gratis?", a: [
          "Sí. Ver historiales, crear la cuenta y cargar servicios es gratis, y no te pedimos tarjeta." ] },
      ] },
      { title: "El código QR", items: [
        { id: "print", q: "¿Cómo imprimo el QR?", a: [
          "Entrá a \"Activos\", tocá \"QR\" en la máquina y elegí \"Imprimir\" o \"Descargar\". Para imprimir varios juntos, usá la sección \"Códigos QR\"." ] },
        { id: "where-to-stick", q: "¿En qué material lo imprimo y dónde lo pego?", a: [
          "Para probar, papel común con cinta transparente sirve. Para que dure, vinilo laminado.",
          "Pegalo en una superficie limpia, a la vista y lejos del calor, el roce y la hidrolavadora: la puerta de la cabina, el tablero o el parante de la puerta. Antes de dejarlo, escanealo una vez para confirmar que se lee." ] },
        { id: "lost-qr", q: "Se rompió o se perdió el QR. ¿Pierdo el historial?", a: [
          "No. El historial está guardado en MaintlyQR, no en el sticker. Volvé a imprimir el mismo código y pegalo de nuevo." ] },
      ] },
      { title: "Cargar servicios", items: [
        { id: "log-service", q: "¿Cómo cargo un service?", a: [
          "Escaneá el QR con tu sesión iniciada, o entrá a \"Activos\" y tocá \"Servicio\" en la máquina. Poné qué se hizo, los kilómetros u horas y una nota con los repuestos." ] },
        { id: "reminder", q: "¿Cómo programo el próximo?", a: [
          "En \"Mis Servicios\", abrí el menú del service y elegí \"Configurar Recordatorio\". Podés poner una fecha, kilómetros u horas. Los ves todos en \"Servicios Programados\"." ] },
        { id: "mistake", q: "Cargué algo mal. ¿Lo puedo borrar?", a: [
          "Dentro de la primera hora lo borrás vos desde \"Mis Servicios\". Después, desde el mismo menú, podés pedirnos que lo borremos. Es así para que nadie pueda limpiar un historial viejo sin que quede registro." ] },
        { id: "offline", q: "¿Funciona sin señal?", a: [
          "Si ya entraste a tu panel antes en ese celular, sí. Lo que cargues queda guardado ahí y se sube solo cuando vuelve la conexión. Escanear un QR sí necesita señal." ] },
      ] },
      { title: "Compartir y privacidad", items: [
        { id: "who-sees", q: "¿Quién puede ver el historial de mi máquina?", a: [
          "Cualquiera que tenga su QR o su enlace, sin crear una cuenta. Esa es la idea: que el próximo mecánico o el comprador lo pueda ver.",
          "Las páginas de las máquinas no aparecen en Google. Igual, no escribas en las notas nada privado, como teléfonos o direcciones de clientes." ] },
        { id: "share", q: "¿Cómo comparto una máquina con otra persona?", a: [
          "Si la tiene cerca, que escanee el QR con su cuenta y toque \"Agregar al Taller\". Si está lejos, guardala primero en \"Chat de Equipo\" y después usá \"Compartir Equipo\" en el menú de la máquina." ] },
        { id: "sold", q: "Vendí la máquina. ¿Qué pasa con el historial?", a: [
          "Queda con la máquina. El comprador escanea el QR y la agrega a su taller. Vos la sacás del tuyo con \"Quitar del Taller\": no se borra nada." ] },
      ] },
    ],
  },
  en: {
    eyebrow: "Help Center",
    title: "How can we help?",
    subtitle: "Short answers to the most common questions.",
    contactTitle: "Didn't find what you were looking for?",
    contactText: "Write to us and we'll reply personally.",
    contactButton: "Write to us",
    groups: [
      { title: "Getting started", items: [
        { id: "first-machine", q: "How do I add my first machine?", a: [
          "Create your account and, in the dashboard, tap \"Add Equipment\" and then \"New Equipment\".",
          "Type, brand and model are enough to start. You can add the photo, VIN and plate later. Once you save it, the machine already has its QR code." ] },
        { id: "found-sticker", q: "I have an unused MaintlyQR sticker. What do I do?", a: [
          "Scan it with your phone camera. If no machine is assigned to it, the page lets you assign yours." ] },
        { id: "free", q: "Is it free?", a: [
          "Yes. Viewing histories, creating an account and logging services is free, and we don't ask for a card." ] },
      ] },
      { title: "The QR code", items: [
        { id: "print", q: "How do I print the QR?", a: [
          "Go to \"Assets\", tap \"QR\" on the machine and choose \"Print\" or \"Download\". To print several at once, use the \"QR Codes\" section." ] },
        { id: "where-to-stick", q: "What should I print it on, and where do I stick it?", a: [
          "To try it out, plain paper with clear tape works. To make it last, use laminated vinyl.",
          "Stick it on a clean, visible surface away from heat, rubbing and pressure washing: the cab door, the panel or the door pillar. Scan it once before you leave to make sure it reads." ] },
        { id: "lost-qr", q: "The QR is damaged or lost. Do I lose the history?", a: [
          "No. The history is stored in MaintlyQR, not on the sticker. Print the same code again and stick it back on." ] },
      ] },
      { title: "Logging services", items: [
        { id: "log-service", q: "How do I log a service?", a: [
          "Scan the QR while logged in, or go to \"Assets\" and tap \"Service\" on the machine. Enter what was done, the kilometres or hours, and a note with the parts used." ] },
        { id: "reminder", q: "How do I schedule the next one?", a: [
          "In \"My Services\", open the service's menu and choose \"Set Reminder\". You can set a date, kilometres or hours. They all show up in \"Scheduled Services\"." ] },
        { id: "mistake", q: "I logged something wrong. Can I delete it?", a: [
          "Within the first hour you can delete it yourself from \"My Services\". After that, you can ask us to delete it from the same menu. It works this way so nobody can quietly wipe an old history." ] },
        { id: "offline", q: "Does it work with no signal?", a: [
          "If you've already opened your dashboard on that phone, yes. Whatever you log is kept there and uploads by itself when the connection returns. Scanning a QR does need signal." ] },
      ] },
      { title: "Sharing and privacy", items: [
        { id: "who-sees", q: "Who can see my machine's history?", a: [
          "Anyone who has its QR or link, with no account. That's the point: the next mechanic or the buyer can see it.",
          "Machine pages don't show up on Google. Even so, don't put anything private in the notes, such as customers' phone numbers or addresses." ] },
        { id: "share", q: "How do I share a machine with someone else?", a: [
          "If they're next to it, they scan the QR with their account and tap \"Add to Workshop\". If they're far away, save them first in \"Team Chat\" and then use \"Share Equipment\" in the machine's menu." ] },
        { id: "sold", q: "I sold the machine. What happens to the history?", a: [
          "It stays with the machine. The buyer scans the QR and adds it to their workshop. You take it out of yours with \"Remove from Workshop\": nothing is deleted." ] },
      ] },
    ],
  },
  pt: {
    eyebrow: "Central de Ajuda",
    title: "Como podemos ajudar?",
    subtitle: "Respostas curtas para as perguntas mais comuns.",
    contactTitle: "Não encontrou o que procurava?",
    contactText: "Escreva para nós e respondemos pessoalmente.",
    contactButton: "Fale conosco",
    groups: [
      { title: "Primeiros passos", items: [
        { id: "first-machine", q: "Como cadastro minha primeira máquina?", a: [
          "Crie sua conta e, no painel, toque em \"Adicionar Equipamento\" e depois em \"Novo Equipamento\".",
          "Tipo, marca e modelo bastam para começar. A foto, o VIN e a placa você pode incluir depois. Ao salvar, a máquina já tem seu QR code." ] },
        { id: "found-sticker", q: "Tenho um adesivo do MaintlyQR sem uso. O que faço?", a: [
          "Escaneie com a câmera do celular. Se ele não tiver nenhuma máquina vinculada, a página permite vincular a sua." ] },
        { id: "free", q: "É grátis?", a: [
          "Sim. Ver históricos, criar a conta e registrar serviços é grátis, e não pedimos cartão." ] },
      ] },
      { title: "O QR code", items: [
        { id: "print", q: "Como imprimo o QR?", a: [
          "Entre em \"Ativos\", toque em \"QR\" na máquina e escolha \"Imprimir\" ou \"Baixar\". Para imprimir vários juntos, use a seção \"Códigos QR\"." ] },
        { id: "where-to-stick", q: "Em que material imprimo e onde colo?", a: [
          "Para testar, papel comum com fita transparente serve. Para durar, use vinil laminado.",
          "Cole em uma superfície limpa e visível, longe do calor, do atrito e da lavadora de alta pressão: a porta da cabine, o painel ou a coluna da porta. Antes de ir embora, escaneie uma vez para confirmar a leitura." ] },
        { id: "lost-qr", q: "O QR estragou ou se perdeu. Perco o histórico?", a: [
          "Não. O histórico fica guardado no MaintlyQR, não no adesivo. Imprima o mesmo código de novo e cole outra vez." ] },
      ] },
      { title: "Registrar serviços", items: [
        { id: "log-service", q: "Como registro um serviço?", a: [
          "Escaneie o QR com sua conta aberta, ou entre em \"Ativos\" e toque em \"Serviço\" na máquina. Informe o que foi feito, os quilômetros ou horas e uma nota com as peças." ] },
        { id: "reminder", q: "Como programo o próximo?", a: [
          "Em \"Meus Serviços\", abra o menu do serviço e escolha \"Definir Lembrete\". Pode ser uma data, quilômetros ou horas. Todos aparecem em \"Serviços Agendados\"." ] },
        { id: "mistake", q: "Registrei algo errado. Posso excluir?", a: [
          "Na primeira hora você mesmo exclui em \"Meus Serviços\". Depois disso, no mesmo menu, pode pedir que nós excluamos. É assim para que ninguém apague um histórico antigo sem deixar registro." ] },
        { id: "offline", q: "Funciona sem sinal?", a: [
          "Se você já abriu seu painel nesse celular antes, sim. O que registrar fica guardado ali e sobe sozinho quando a conexão volta. Escanear um QR precisa de sinal." ] },
      ] },
      { title: "Compartilhar e privacidade", items: [
        { id: "who-sees", q: "Quem pode ver o histórico da minha máquina?", a: [
          "Qualquer pessoa que tenha o QR ou o link, sem criar conta. Essa é a ideia: que o próximo mecânico ou o comprador possa ver.",
          "As páginas das máquinas não aparecem no Google. Mesmo assim, não escreva nada privado nas notas, como telefones ou endereços de clientes." ] },
        { id: "share", q: "Como compartilho uma máquina com outra pessoa?", a: [
          "Se ela estiver perto, basta escanear o QR com a própria conta e tocar em \"Adicionar à Oficina\". Se estiver longe, salve a pessoa primeiro no \"Chat da Equipe\" e depois use \"Compartilhar Equipamento\" no menu da máquina." ] },
        { id: "sold", q: "Vendi a máquina. O que acontece com o histórico?", a: [
          "Fica com a máquina. O comprador escaneia o QR e adiciona à oficina dele. Você tira da sua com \"Remover da Oficina\": nada é apagado." ] },
      ] },
    ],
  },
};
