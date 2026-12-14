import type { StudioLang } from "@/lib/studio-locale";

function joinList(items: string[], en: boolean) {
  if (items.length <= 1) return items[0] ?? "";
  const head = items.slice(0, -1).join(", ");
  const tail = items[items.length - 1];
  return en ? `${head} and ${tail}` : `${head} y ${tail}`;
}

export function studioCopy(lang: StudioLang) {
  const en = lang === "en";
  return {
    language: en ? "Language" : "Idioma",
    nav: {
      today: en ? "Today" : "Hoy",
      inquiries: en ? "Inquiries" : "Solicitudes",
      appointments: en ? "Visits" : "Citas",
      calendar: en ? "Calendar" : "Agenda",
      presence: en ? "Places" : "Lugares",
      prices: en ? "Prices" : "Precios",
      content: en ? "Content" : "Contenido",
      proposals: en ? "Proposals" : "Propuestas",
      journal: en ? "Journal" : "Journal",
      logout: en ? "Log out" : "Salir",
      menu: en ? "Studio" : "Estudio",
    },
    install: en ? "Install the app" : "Instalar la app",
    installing: en ? "Installing…" : "Instalando…",
    installHint: en
      ? "Chrome did not open the installer. Open the ⋮ menu and tap Install app."
      : "Chrome no abrió el instalador. Abre el menú ⋮ y pulsa Instalar app.",
    notify: {
      kicker: en ? "Notifications" : "Notificaciones",
      titleAndroid: en ? "Turn them on for this Android" : "Actívalas en este Android",
      titleDevice: en ? "Turn them on for this device" : "Actívalas en este dispositivo",
      askAndroid: en
        ? "Allow notifications on this Android so requests, consultations and appointments reach you."
        : "Activa las notificaciones en este Android para que te lleguen las solicitudes, las consultas y las citas.",
      askDevice: en
        ? "Allow notifications on this device so requests, consultations and appointments reach you."
        : "Activa las notificaciones en este dispositivo para que te lleguen las solicitudes, las consultas y las citas.",
      enable: en ? "Turn on notifications" : "Activar notificaciones",
      enabling: en ? "Asking…" : "Pidiendo permiso…",
      later: en ? "Not now" : "Ahora no",
      deniedAndroid: en
        ? "Android is blocking notifications. Press and hold the Studio icon, open App info, and allow Notifications. In Chrome, tap the lock beside the address, then Notifications, then Allow."
        : "Android está bloqueando las notificaciones. Mantén pulsado el icono de Estudio, abre Información de la aplicación y permite Notificaciones. En Chrome, pulsa el candado junto a la dirección, luego Notificaciones y Permitir.",
      deniedDevice: en
        ? "Notifications are blocked. Allow them for this site in the browser settings, then open the studio again."
        : "Las notificaciones están bloqueadas. Permítelas para este sitio en los ajustes del navegador y vuelve a abrir el estudio.",
      ready: en
        ? "Notifications are on. Requests, consultations and appointments will arrive here."
        : "Notificaciones activadas. Las solicitudes, consultas y citas llegarán aquí.",
      failed: en
        ? "Notifications did not finish turning on. Try again."
        : "No se terminaron de activar las notificaciones. Inténtalo otra vez.",
      unconfiguredAndroid: en
        ? "This Android allowed notifications, but the studio cannot send them until the server keys are set."
        : "Este Android ya permitió las notificaciones, pero el estudio aún no puede enviarlas hasta configurar las claves del servidor.",
      unconfiguredDevice: en
        ? "This device allowed notifications, but the studio cannot send them until the server keys are set."
        : "Este dispositivo ya permitió las notificaciones, pero el estudio aún no puede enviarlas hasta configurar las claves del servidor.",
    },
    bell: {
      label: en ? "Notifications" : "Notificaciones",
      empty: en ? "Nothing new." : "Nada nuevo.",
      inquiry: en ? "New request" : "Solicitud nueva",
      consultation: en ? "New consultation" : "Consulta nueva",
      appointment: en ? "New appointment" : "Cita nueva",
      test: en ? "Send a test to this phone" : "Enviar una prueba a este teléfono",
      testing: en ? "Sending…" : "Enviando…",
      testSent: en ? "Sent. Check the top of the phone." : "Enviada. Mira arriba en el teléfono.",
    },
    offline: en
      ? "Offline. The studio cannot refresh."
      : "Sin conexión. No se puede actualizar el estudio.",
    login: {
      title: en ? "Studio" : "Estudio",
      intro: en
        ? "Enter the password to see inquiries, the calendar, places, prices and delivery times."
        : "Escribe la contraseña para ver solicitudes, la agenda, los lugares, los precios y los plazos.",
      password: en ? "Password" : "Contraseña",
      enter: en ? "Enter" : "Entrar",
      checking: en ? "Checking…" : "Comprobando…",
      closed: en
        ? "This page stays closed until ADMIN_PASSWORD is added in Vercel and the site is published again."
        : "Esta página sigue cerrada hasta añadir ADMIN_PASSWORD en Vercel y volver a publicar el sitio.",
    },
    appointments: {
      title: en ? "Appointments" : "Citas",
      intro: en
        ? "Client requests stay on hold until you send the acceptance link."
        : "Las solicitudes quedan en espera hasta que envías el enlace de aceptación.",
      empty: en ? "No client appointments yet." : "Todavía no hay citas de clientes.",
      hold: en ? "Awaiting acceptance" : "Pendiente de aceptar",
      confirmed: en ? "Accepted" : "Aceptada",
      done: en ? "Done" : "Hecha",
      cancelled: en ? "Cancelled" : "Cancelada",
      copy: en ? "Copy acceptance link" : "Copiar enlace de aceptación",
      copied: en ? "Copied" : "Copiado",
      generate: en ? "Create acceptance link" : "Crear enlace de aceptación",
      release: en ? "Release this time" : "Liberar esta hora",
      when: en ? "Lisbon time" : "Hora de Lisboa",
    },
    home: {
      title: en ? "Today" : "Hoy",
      fresh: (count: number) =>
        en
          ? count === 1
            ? "1 new inquiry"
            : `${count} new inquiries`
          : count === 1
            ? "1 solicitud nueva"
            : `${count} solicitudes nuevas`,
      noFresh: en ? "No new inquiries." : "No hay solicitudes nuevas.",
      seeAll: en ? "See all" : "Ver todas",
      agenda: en ? "Today’s calendar" : "Agenda de hoy",
      empty: en ? "Nothing waiting today." : "Nada pendiente hoy.",
      allDay: en ? "All day" : "Todo el día",
      noName: en ? "No name" : "Sin nombre",
      next: en ? "Up next" : "Lo siguiente",
      rest: en ? "Rest of today" : "El resto del día",
      moreInquiries: (count: number) =>
        en
          ? count === 1
            ? "1 new inquiry"
            : `${count} new inquiries`
          : count === 1
            ? "1 solicitud nueva"
            : `${count} solicitudes nuevas`,
    },
    presence: {
      card: en ? "Places and dates" : "Lugares y fechas",
      cardEmpty: en ? "No place on the homepage yet." : "Todavía no hay ningún lugar en la portada.",
      cardAction: en ? "Write a place" : "Anotar un lugar",
      title: en ? "Places and dates" : "Lugares y fechas",
      intro: en
        ? "Choose the country from the list, then the dates. Add another country with the plus when the same dates cover a neighbour too. The city is optional. Publishing puts a banner on the homepage and on the pages where that availability helps someone book."
        : "Elige el país en la lista y luego las fechas. Con el más añades otro país cuando las mismas fechas cubren también un vecino. La ciudad es opcional. Al publicar, sale un banner en la portada y en las páginas donde esa disponibilidad ayuda a reservar.",
      region: en ? "Region" : "Región",
      europe: en ? "Europe" : "Europa",
      latin: en ? "Latin America" : "América Latina",
      city: en ? "City, if you already know it" : "Ciudad, si ya la sabes",
      cityHint: en ? "You can publish with the country alone." : "Puedes publicar solo con el país.",
      country: en ? "Country" : "País",
      chooseCountry: en ? "Choose a country" : "Elige un país",
      addCountry: en ? "Add another country" : "Añadir otro país",
      from: en ? "From" : "Desde",
      to: en ? "To" : "Hasta",
      visible: en ? "Show on the homepage" : "Mostrar en la portada",
      save: en ? "Publish on the homepage" : "Publicar en la portada",
      remove: en ? "Remove" : "Quitar",
      saved: en ? "Published. The homepage shows this banner." : "Publicado. La portada ya muestra este banner.",
      removed: en ? "Removed. The homepage keeps the places that remain." : "Quitado. La portada se queda con los lugares que siguen.",
      cleared: en ? "Removed. The homepage is not announcing a city." : "Quitado. La portada no anuncia ninguna ciudad.",
      empty: en ? "No place yet. The homepage is not announcing a city." : "Todavía no hay ningún lugar. La portada no anuncia ninguna ciudad.",
      preview: en ? "On the homepage" : "En la portada",
      example: en
        ? "It will read like this: 1–15 Feb · Costa Rica."
        : "Se leerá así: 1–15 feb · Costa Rica.",
      hidden: en ? "Hidden" : "Oculta",
      past: en ? "The date has passed" : "La fecha ya pasó",
      newStay: en ? "Another place" : "Otro lugar",
      seeHome: en ? "See the homepage" : "Ver la portada",
      storage: {
        blob: en
          ? "Publishing updates the live homepage within a few seconds."
          : "Al publicar, la portada en línea se actualiza en unos segundos.",
        local: en
          ? "This computer only. The published site does not change from here."
          : "Solo este ordenador. La web publicada no cambia desde aquí.",
        readonly: en
          ? "Saving is off until the studio storage is connected. The homepage will not show a city."
          : "No se puede guardar hasta conectar el almacén del estudio. La portada no mostrará ninguna ciudad.",
      },
    },
    inquiries: {
      title: en ? "Inquiries" : "Solicitudes",
      one: en ? "Inquiry" : "Solicitud",
      filter: en ? "Filter" : "Filtro",
      filters: {
        new: en ? "New" : "Nuevas",
        replied: en ? "Done" : "Hechas",
        archived: en ? "Archive" : "Archivo",
      },
      badge: {
        new: en ? "New" : "Nueva",
        replied: en ? "Replied" : "Respondida",
        archived: en ? "Archived" : "Archivada",
      },
      empty: en ? "Nothing in this list." : "No hay solicitudes en esta lista.",
      back: en ? "Back to the list" : "Volver a la lista",
      email: "Email",
      phone: en ? "Phone" : "Teléfono",
      noPhone: en ? "Not given" : "No lo dejó",
      date: en ? "Date" : "Fecha",
      place: en ? "Place" : "Lugar",
      clientLanguage: en ? "Language" : "Idioma",
      budget: en ? "Budget" : "Presupuesto",
      package: en ? "Package" : "Paquete",
      media: en ? "Photo or film" : "Foto o vídeo",
      noStory: en ? "No story written." : "No escribió una historia.",
      whatsappMissing: en ? "WhatsApp · no phone" : "WhatsApp · sin teléfono",
      replied: en ? "Mark replied" : "Marcar respondida",
      accept: en ? "Accept and create booking link" : "Aceptar y crear enlace de reserva",
      bookingTitle: en ? "Booking link" : "Enlace de reserva",
      bookingLink: en ? "Copy booking link" : "Copiar enlace de reserva",
      bookingCopied: en ? "Copied" : "Copiado",
      bookingHelp: en
        ? "Send this link only after you accept the inquiry. It is not linked from the website."
        : "Envía este enlace solo cuando aceptes la solicitud. No está enlazado desde la web.",
      archive: en ? "Archive" : "Archivar",
      restore: en ? "Move back to new" : "Devolver a nuevas",
      flexible: en ? "Flexible date" : "Fecha flexible",
      noDate: en ? "No date" : "Sin fecha",
      range: (from: string, to: string) => (en ? `${from} to ${to}` : `del ${from} al ${to}`),
      whatsapp: (name: string, service: string) =>
        en
          ? `Hello ${name}, this is Agota from Oracle of Freedom. I read your message about ${service}.`
          : `Hola ${name}, soy Agota de Oracle of Freedom. He leído tu mensaje sobre ${service}.`,
      languages: {
        en: en ? "English" : "Inglés",
        es: en ? "Spanish" : "Español",
        lt: en ? "Lithuanian" : "Lituano",
        pt: en ? "Portuguese" : "Portugués",
      } as Record<string, string>,
    },
    prices: {
      title: en ? "Prices" : "Precios",
      heading: en ? "Prices and delivery" : "Precios y plazos",
      panes: {
        prices: en ? "Prices" : "Precios",
        delivery: en ? "Delivery" : "Plazos",
        promos: en ? "Promotions" : "Promociones",
      },
      groups: {
        portraits: en ? "Portraits" : "Retratos",
        elopements: "Elopements",
        retreats: en ? "Retreats" : "Retiros",
        festivals: en ? "Festivals" : "Festivales",
        places: en ? "Places" : "Lugares",
      },
      kind: {
        photo: en ? "Photo" : "Foto",
        video: en ? "Video" : "Vídeo",
        combo: en ? "Photo and film" : "Foto y vídeo",
        addon: "Extra",
      },
      storage: {
        blob: en
          ? "Saves appear on the site in a few seconds. The price is shared; the delivery line can differ by language."
          : "Se ve en la web en unos segundos. El precio es el mismo; el plazo puede cambiar en cada idioma.",
        local: en
          ? "This computer only. The public site keeps the starting prices and delivery lines until Vercel Blob is connected."
          : "Solo este ordenador. La web pública sigue con los precios y los plazos de partida hasta conectar Vercel Blob.",
        readonly: en
          ? "Saving is off until Vercel Blob is connected. Visitors still see the starting prices and delivery lines."
          : "No se puede guardar hasta conectar Vercel Blob. Quien visita sigue viendo los precios y los plazos de partida.",
      },
      locales: {
        en: en ? "English" : "Inglés",
        es: en ? "Spanish" : "Español",
        pt: en ? "Portuguese" : "Portugués",
      },
      shared: en ? "Shared delivery times" : "Plazos compartidos",
      sharedHelp: en
        ? "These short phrases fill the gaps on every page. Leave one as it is to keep today’s wording."
        : "Estas frases cortas rellenan los huecos de la web. Déjala igual para conservar el texto de hoy.",
      timings: {
        artistGalleryWeeks: {
          label: en ? "Photo galleries" : "Galerías de fotos",
          hint: en
            ? "Portraits, press kits, live sets and festival photo galleries"
            : "Retratos, kits de prensa, sets en directo y galerías de festival",
        },
        artistFilmWeeks: {
          label: en ? "Artist films and reels" : "Películas y reels",
          hint: en
            ? "Cards that use this phrase. A card with its own sentence, such as the music video, stays as written."
            : "Las fichas que usan esta frase. Una ficha con su propia frase, como el videoclip, se queda como está.",
        },
        elopementGalleryWeeks: {
          label: en ? "Elopement photographs" : "Fotos de elopement",
          hint: en
            ? "The gallery time on elopement and small-wedding photos"
            : "El plazo de la galería en fotos de elopement y boda pequeña",
        },
        elopementFilmWeeks: {
          label: en ? "Elopement films" : "Películas de elopement",
          hint: en
            ? "Elopement film and the small-wedding highlight"
            : "La película de elopement y el resumen de la boda pequeña",
        },
        expressPhotoDays: {
          label: en ? "Express photographs" : "Fotos exprés",
          hint: en ? "The rushed photo phrase, such as ~7 days" : "La frase de fotos urgentes, por ejemplo ~7 días",
        },
        expressFilmDays: {
          label: en ? "Express film" : "Película exprés",
          hint: en ? "The rushed film phrase, such as 10–14 days" : "La frase de película urgente, por ejemplo 10–14 días",
        },
      },
      fromPlus: (amount: string | number) =>
        en ? `Shown on the site as from €${amount}+` : `En la web se ve desde €${amount}+`,
      fromRange: (amount: string | number, to: string | number) =>
        en ? `Shown on the site as from €${amount}–${to}` : `En la web se ve desde €${amount}–${to}`,
      quoteOnly: en ? "Quote only" : "Solo presupuesto",
      eurosFor: (name: string) => (en ? `Euros for ${name}` : `Euros de ${name}`),
      minimumPrice: en ? "Minimum price" : "Precio mínimo",
      rushPercent: en ? "Rush percentage" : "Porcentaje urgente",
      rushPercentFor: (name: string) =>
        en ? `Rush percentage for ${name}` : `Porcentaje urgente de ${name}`,
      visible: en ? "Show" : "Visible",
      deliveryLine: en ? "Delivery line" : "Plazo de entrega",
      noDelivery: en ? "No delivery line on this card" : "Sin plazo en esta ficha",
      saved: en ? "Saved. The site updates in a few seconds." : "Guardado. La web se actualiza en unos segundos.",
      saving: en ? "Saving…" : "Guardando…",
      save: en ? "Save prices and delivery" : "Guardar precios y plazos",
      promos: en ? "Promotions" : "Promociones",
      promosHelp: en
        ? "A live promotion strikes the old price and disappears after the end date."
        : "Una promoción viva tacha el precio anterior y desaparece al pasar la fecha.",
      noPromos: en ? "There are no promotions yet." : "Todavía no hay promociones.",
      promoStatus: {
        live: en ? "Live" : "Viva",
        scheduled: en ? "Scheduled" : "Programada",
        ended: en ? "Ended" : "Terminada",
        off: en ? "Off" : "Apagada",
      },
      code: (value: string) => (en ? `code ${value}` : `código ${value}`),
      edit: en ? "Edit" : "Editar",
      delete: en ? "Delete" : "Borrar",
      editPromo: en ? "Edit promotion" : "Editar promoción",
      newPromo: en ? "New promotion" : "Nueva promoción",
      name: en ? "Name" : "Nombre",
      discount: en ? "Discount" : "Descuento",
      percent: en ? "Percent" : "Porcentaje",
      euros: en ? "Euros" : "Euros",
      appliesTo: en ? "Applies to" : "Se aplica a",
      allSessions: en ? "Every session" : "Todas las sesiones",
      starts: en ? "Starts" : "Empieza",
      ends: en ? "Ends" : "Termina",
      codeOptional: en ? "Code (optional)" : "Código (opcional)",
      bannerEn: en ? "English notice (optional)" : "Aviso en inglés (opcional)",
      bannerEs: en ? "Spanish notice (optional)" : "Aviso en español (opcional)",
      bannerPt: en ? "Portuguese notice (optional)" : "Aviso en portugués (opcional)",
      activate: en ? "Turn this promotion on" : "Activar esta promoción",
      updatePromo: en ? "Update promotion" : "Actualizar promoción",
      createPromo: en ? "Create promotion" : "Crear promoción",
      cancel: en ? "Cancel" : "Cancelar",
    },
    calendar: {
      title: en ? "Calendar" : "Agenda",
      intro: en
        ? "A dashed line is on hold. A terracotta edge means two bookings overlap."
        : "La línea discontinua es una cita en espera. El borde terracota avisa de un cruce.",
      storage: {
        blob: en
          ? "Saved in the private calendar. This screen is not published on the site."
          : "Guardado en el calendario privado. Esta pantalla no se publica en la web.",
        local: en
          ? "Saved on this computer only. This screen is not published on the site."
          : "Guardado solo en este ordenador. Esta pantalla no se publica en la web.",
        readonly: en
          ? "Saving is off until Vercel Blob is connected."
          : "No se puede guardar hasta conectar Vercel Blob.",
      },
      upcoming: en ? "Upcoming" : "Próximas",
      previous: en ? "Previous" : "Anterior",
      next: en ? "Next" : "Siguiente",
      today: en ? "Today" : "Hoy",
      dayCount: (label: string, count: number) =>
        en
          ? `${label}, ${count === 1 ? "1 booking" : `${count} bookings`}`
          : `${label}, ${count === 1 ? "1 cita" : `${count} citas`}`,
      newBooking: en ? "New booking" : "Nueva cita",
      emptyDay: en ? "Nothing this day." : "Nada este día.",
      overlap: en ? "Overlaps another booking." : "Se cruza con otra cita.",
      settings: en ? "Booking settings" : "Ajustes de reservas",
      inviteTitle: en ? "Private booking link" : "Enlace privado de reserva",
      inviteHelp: en
        ? "Send this when someone should book a call without filling the inquiry form. Turn it off anytime."
        : "Envíalo cuando alguien deba reservar una llamada sin rellenar el formulario. Apágalo cuando quieras.",
      inviteOff: en ? "No private booking link is active." : "No hay ningún enlace privado activo.",
      inviteGenerate: en ? "Create private booking link" : "Crear enlace privado de reserva",
      inviteCopy: en ? "Copy private booking link" : "Copiar enlace privado de reserva",
      inviteCopied: en ? "Copied" : "Copiado",
      inviteNew: en ? "Create a new link" : "Crear un enlace nuevo",
      inviteDisable: en ? "Turn off this link" : "Apagar este enlace",
      editBooking: en ? "Edit booking" : "Editar cita",
      close: en ? "Close" : "Cerrar",
      another: en ? "Create another" : "Crear otra",
      titleField: en ? "Title" : "Título",
      type: en ? "Type" : "Tipo",
      status: en ? "Status" : "Estado",
      date: en ? "Date" : "Fecha",
      allDay: en ? "All day" : "Todo el día",
      starts: en ? "Starts" : "Empieza",
      ends: en ? "Ends" : "Termina",
      with: en ? "With" : "Con",
      contact: en ? "Contact" : "Contacto",
      place: en ? "Place" : "Lugar",
      note: en ? "Note" : "Nota",
      clash: (names: string) =>
        en
          ? `Overlaps ${names}. You can save it anyway.`
          : `Se cruza con ${names}. Puedes guardarla igual.`,
      saved: en ? "Saved." : "Guardada.",
      saving: en ? "Saving…" : "Guardando…",
      saveChanges: en ? "Save changes" : "Guardar cambios",
      saveBooking: en ? "Save booking" : "Guardar cita",
      delete: en ? "Delete" : "Borrar",
      kind: {
        meeting: en ? "Meeting" : "Reunión",
        session: en ? "Session" : "Sesión",
        event: en ? "Event" : "Evento",
      },
      bookingStatus: {
        hold: en ? "On hold" : "En espera",
        confirmed: en ? "Confirmed" : "Confirmada",
        done: en ? "Done" : "Hecha",
        cancelled: en ? "Cancelled" : "Cancelada",
      },
    },
    settings: {
      title: en ? "Settings" : "Ajustes",
      back: en ? "Back to the calendar" : "Volver a la agenda",
      viewSite: en ? "View the site" : "Ver el sitio",
      saved: en ? "Settings saved." : "Ajustes guardados.",
      copy: en ? "Copy" : "Copiar",
      copied: en ? "Copied" : "Copiado",
      hours: en ? "Hours" : "Horario",
      page: en ? "Booking page" : "Página de reservas",
      pageHelpBefore: en
        ? "These types are offered on the private booking link you send after accepting an inquiry. "
        : "Estos tipos se ofrecen en el enlace privado que envías al aceptar una solicitud. ",
      pageHelpAfter: en
        ? "Times are saved in the studio timezone below."
        : "Las horas se guardan en la zona horaria del estudio abajo.",
      timeZone: en ? "Studio timezone" : "Zona horaria del estudio",
      timeZoneHelp: en
        ? "Weekly hours and bookings use this timezone. Guests still see times in their own zone."
        : "El horario semanal y las citas usan esta zona. Los invitados siguen viendo la hora en la suya.",
      inviteTitle: en ? "Private booking link" : "Enlace privado de reserva",
      inviteHelp: en
        ? "A shareable booking page for Zoom or Meet calls. No inquiry form needed. Turning it off stops new bookings on that URL."
        : "Una página de reserva para llamadas de Zoom o Meet. Sin formulario de solicitud. Al apagarlo, esa URL deja de aceptar reservas.",
      inviteOff: en ? "No private booking link is active." : "No hay ningún enlace privado activo.",
      inviteGenerate: en ? "Create private booking link" : "Crear enlace privado de reserva",
      inviteCopy: en ? "Copy link" : "Copiar enlace",
      inviteCopied: en ? "Copied" : "Copiado",
      inviteNew: en ? "Create a new link" : "Crear un enlace nuevo",
      inviteDisable: en ? "Turn off this link" : "Apagar este enlace",
      types: en ? "Booking types" : "Tipos de cita",
      visible: en ? "Show" : "Visible",
      remove: en ? "Remove" : "Quitar",
      nameLocale: (code: string) => (en ? `Name · ${code}` : `Nombre · ${code}`),
      descriptionLocale: (code: string) => (en ? `Description · ${code}` : `Descripción · ${code}`),
      minutes: en ? "Minutes" : "Minutos",
      type: en ? "Type" : "Tipo",
      addType: en ? "Add a booking type" : "Añadir tipo de cita",
      week: en ? "Weekly hours" : "Horario de la semana",
      opens: en ? "Opens" : "Abre",
      closes: en ? "Closes" : "Cierra",
      daysAhead: en ? "Days open ahead" : "Días abiertos por delante",
      notice: en ? "Minimum notice · hours" : "Aviso mínimo · horas",
      buffer: en ? "Buffer · minutes" : "Margen · minutos",
      usualPlace: en ? "Usual place" : "Lugar habitual",
      meetingUrl: en ? "Meet or Zoom link" : "Enlace de Meet o Zoom",
      meetingUrlHelp: en
        ? "Your personal join link. Guests see it after they confirm the appointment."
        : "Tu enlace personal. Los invitados lo ven al confirmar la cita.",
      saving: en ? "Saving…" : "Guardando…",
      save: en ? "Save settings" : "Guardar ajustes",
      start: en ? "Start" : "Iniciar",
      close: en ? "Close" : "Cerrar",
      googleConnected: en ? "Google Calendar connected." : "Google Calendar conectado.",
      googleMissing: en
        ? "Tap Start and paste the Client ID and the Client secret."
        : "Pulsa Iniciar y pega el Client ID y el Client secret.",
      googleError: en
        ? "Google Calendar could not connect. Check the details and try again."
        : "No se pudo conectar Google Calendar. Revisa los datos y vuelve a intentarlo.",
      connected: (account: string, summary: string) =>
        en
          ? `Connected${account ? ` as ${account}` : ""}. Bookings move both ways with ${summary}.`
          : `Conectado${account ? ` como ${account}` : ""}. Las citas van y vienen con ${summary}.`,
      googleIntro: en
        ? "Tap Start. The names and the return address are ready to edit."
        : "Pulsa Iniciar. Los nombres y la dirección de vuelta ya se pueden cambiar.",
      projectOpen: en ? "Open" : "Abre",
      projectAfter: en
        ? "and create a project. Use this name, or change it:"
        : "y crea un proyecto. Usa este nombre, o cámbialo:",
      projectName: en ? "Project name" : "Nombre del proyecto",
      enableApi: en
        ? "In that project, open APIs & Services, then Library, search for Google Calendar API and click Enable."
        : "En ese proyecto, abre APIs y servicios, luego Biblioteca, busca Google Calendar API y pulsa Habilitar.",
      consent: en
        ? "Open APIs & Services, then OAuth consent screen. Choose External, add the Google account of the calendar and save."
        : "Abre APIs y servicios, luego Pantalla de consentimiento de OAuth. Elige Externo, añade la cuenta de Google del calendario y guarda.",
      clientBefore: en
        ? "Open Credentials, then Create credentials, then OAuth client ID. Choose Web application. Use this name, or change it:"
        : "Abre Credenciales, luego Crear credenciales, luego ID de cliente de OAuth. Elige Aplicación web. Usa este nombre, o cámbialo:",
      clientName: en ? "OAuth client name" : "Nombre del cliente OAuth",
      redirectHelp: en
        ? "Under Authorized redirect URIs, add the address below exactly as it is written."
        : "En URI de redireccionamiento autorizados, añade la dirección de abajo tal como está escrita.",
      redirect: en ? "Authorized return address" : "Dirección de vuelta autorizada",
      pasteClientId: en ? "Paste the Client ID" : "Pega el Client ID",
      secretSaved: en
        ? "Already saved. Paste a new one only to replace it."
        : "Ya está guardado. Pega uno nuevo solo para cambiarlo.",
      pasteSecret: en ? "Paste the Client secret" : "Pega el Client secret",
      googleSaved: en
        ? "Google details saved. Tap Connect Google Calendar and sign in."
        : "Datos de Google guardados. Pulsa Conectar Google Calendar e inicia sesión.",
      saveDetails: en ? "Save these details" : "Guardar estos datos",
      connect: en ? "Connect Google Calendar" : "Conectar Google Calendar",
      calendarOf: en ? "Calendar for the bookings" : "Calendario de las citas",
      primary: en ? " · primary" : " · principal",
      useCalendar: en ? "Use this calendar" : "Usar este calendario",
      disconnect: en ? "Disconnect Google" : "Desconectar Google",
      ical: en ? "Android calendar" : "Calendario en Android",
      icalIntro: en
        ? "Use Chrome on the Android phone, signed in to the Google account of that calendar."
        : "Usa Chrome en el Android, con la cuenta de Google de ese calendario.",
      outbound: en ? "Outgoing URL" : "URL de salida",
      outboundHelp: en
        ? "Copy it. In Google Calendar, open Other calendars, tap +, choose From URL, and paste it. That creates a new calendar. On Android, if Chrome shows the small page, choose Desktop site. New bookings can take a few hours to appear."
        : "Cópiala. En Google Calendar, abre Otros calendarios, pulsa +, elige Desde URL y pégala. Así se crea un calendario nuevo. En el Android, si Chrome muestra la página pequeña, elige Sitio de ordenador. Las citas nuevas pueden tardar unas horas.",
      addOnAndroid: en ? "Add to Google Calendar" : "Añadir a Google Calendar",
      inbound: en ? "Incoming URL" : "URL de entrada",
      inboundHelp: en
        ? "In Chrome, open calendar.google.com and choose Desktop site. Tap the gear, then your calendar, then Integrate calendar, then Secret address in iCal format. Copy it, come back, paste it here and save."
        : "En Chrome, abre calendar.google.com y elige Sitio de ordenador. Pulsa el engranaje, tu calendario, Integrar el calendario y Dirección secreta en formato iCal. Cópiala, vuelve, pégala aquí y guarda.",
      openSecret: en ? "Open the secret address" : "Abrir la dirección secreta",
      saveInbound: en ? "Save incoming URL" : "Guardar URL de entrada",
      inboundSaved: en ? "Incoming URL saved." : "URL de entrada guardada.",
      newLink: en ? "Create another outgoing link" : "Crear otro enlace de salida",
    },
    proposals: {
      title: en ? "Proposals" : "Propuestas",
      editTitle: en ? "Edit proposal" : "Editar propuesta",
      intro: en
        ? "Tailored pitch decks after a call, or once someone has agreed to receive one. Never the first cold email."
        : "Presentaciones a medida después de una llamada, o cuando alguien ya ha pedido una. Nunca el primer correo en frío.",
      readonly: en
        ? "Vercel Blob is not connected yet, so proposals cannot be saved here."
        : "Vercel Blob aún no está conectado, así que aquí no se pueden guardar propuestas.",
      storage: {
        blob: en
          ? "Saved privately. Public links are not listed on the site."
          : "Guardado en privado. Los enlaces públicos no aparecen en el sitio.",
        local: en
          ? "This computer only until Vercel Blob is connected."
          : "Solo este ordenador hasta conectar Vercel Blob.",
      },
      templatesTitle: en ? "Proposal templates" : "Plantillas de propuesta",
      defaultsTitle: en ? "Default project tiles" : "Fotos de proyectos por defecto",
      editTemplateTitle: en ? "Edit template" : "Editar plantilla",
      templatesIntro: en
        ? "A template is only layout, section set and short generic starter copy. Client text lives on each proposal."
        : "Una plantilla es solo el diseño, las secciones y un texto genérico corto. El texto del cliente vive en cada propuesta.",
      createTemplate: en ? "Create template" : "Crear plantilla",
      backToProposals: en ? "Back to proposals" : "Volver a propuestas",
      opens: en ? "Opens" : "Aperturas",
      lastOpened: en ? "Last opened" : "Última apertura",
      downloadPdf: en ? "Download PDF" : "Descargar PDF",
      example: en ? "Example" : "Ejemplo",
    },
    content: {
      title: en ? "Content" : "Contenido",
      intro: en
        ? "Add reviews, photos and films to the site. Choose the pages they go on, and they appear there within a minute. Gallery layouts control how those photos sit on each page."
        : "Añade reseñas, fotos y vídeos al sitio. Elige las páginas donde van y aparecen en menos de un minuto. Los diseños de galería controlan cómo se ven las fotos en cada página.",
      back: en ? "Back to content" : "Volver a contenido",
      open: en ? "Open" : "Abrir",
      readonly: en
        ? "Vercel Blob is not connected yet, so nothing can be saved here."
        : "Vercel Blob aún no está conectado, así que aquí no se puede guardar nada.",
      cards: {
        reviews: {
          title: en ? "Reviews" : "Reseñas",
          body: en
            ? "Paste a review, say who it is from and what the service was, and pick the pages."
            : "Pega una reseña, indica de quién es y qué servicio fue, y elige las páginas.",
        },
        photos: {
          title: en ? "Photos" : "Fotos",
          body: en
            ? "Upload photos to the homepage, the portfolio and any service gallery."
            : "Sube fotos a la portada, al portafolio y a cualquier galería de servicio.",
        },
        videos: {
          title: en ? "Films" : "Vídeos",
          body: en
            ? "Upload a film from your computer, or paste a YouTube or Instagram link, and choose where it plays."
            : "Sube un vídeo desde tu ordenador, o pega un enlace de YouTube o Instagram, y elige dónde se reproduce.",
        },
        workedWith: {
          title: en ? "Worked with" : "He trabajado con",
          body: en
            ? "Switch the homepage strip on, set its label, and add the names and logos in the order you want."
            : "Activa la franja de la portada, define su etiqueta y añade nombres y logos en el orden que quieras.",
        },
        layouts: {
          title: en ? "Gallery layouts" : "Diseños de galería",
          body: en
            ? "After photos are on the right pages, choose how each gallery looks: masonry, grid, or spotlight."
            : "Cuando las fotos ya están en las páginas correctas, elige cómo se ve cada galería: mosaico, rejilla o destacado.",
        },
        journal: {
          title: en ? "Journal" : "Journal",
          body: en
            ? "Write, edit and publish guides in English, Spanish and Portuguese."
            : "Escribe, edita y publica guías en inglés, español y portugués.",
        },
        profile: {
          title: en ? "One-page profile" : "Perfil de una página",
          body: en
            ? "A single page for hotels, retreat centres and festivals. Print it as a clean A4 PDF."
            : "Una sola página para hoteles, centros de retiro y festivales. Se imprime como un PDF A4 limpio.",
        },
      },
      layouts: {
        title: en ? "Gallery layouts" : "Diseños de galería",
        intro: en
          ? "Pick a page, then set the look. This does not move photos between pages."
          : "Elige una página y luego el aspecto. Esto no mueve fotos de una página a otra.",
        page: en ? "Page" : "Página",
        style: en ? "Layout" : "Diseño",
        styles: {
          masonry: en ? "Masonry · natural heights" : "Mosaico · alturas naturales",
          grid: en ? "Even grid · cropped" : "Rejilla pareja · recortadas",
          spotlight: en ? "Spotlight · first photo large" : "Destacado · primera foto grande",
        },
        columns: en ? "Columns on large screens" : "Columnas en pantallas grandes",
        gap: en ? "Spacing" : "Espacio",
        gaps: {
          snug: en ? "Snug" : "Compacto",
          normal: en ? "Normal" : "Normal",
          roomy: en ? "Roomy" : "Holgado",
        },
        mobile: en ? "Photos on the phone before “view more”" : "Fotos en el móvil antes de «ver más»",
        mobileAll: en ? "Show all" : "Mostrar todas",
        save: en ? "Save this page layout" : "Guardar el diseño de esta página",
        saving: en ? "Saving…" : "Guardando…",
        saved: en ? "Saved. The page updates within a minute." : "Guardado. La página se actualiza en menos de un minuto.",
        reset: en ? "Back to default" : "Volver al valor por defecto",
      },
      pages: {
        home: en ? "Homepage" : "Portada",
        people: en ? "People page" : "Página Personas",
        experiences: en ? "Experiences page" : "Página Experiencias",
        portfolio: en ? "Portfolio page" : "Página Portafolio",
        portraits: en ? "Portraits & couples" : "Retratos y parejas",
        elopements: en ? "Elopements & weddings" : "Elopements y bodas",
        retreats: en ? "Retreats & gatherings" : "Retiros y encuentros",
        festivals: en ? "Festivals & artists" : "Festivales y artistas",
        places: en ? "Places" : "Lugares",
      } as Record<string, string>,
      tabs: {
        portraits: en ? "Portraits & Couples" : "Retratos y parejas",
        elopements: en ? "Elopements" : "Elopements",
        retreats: en ? "Retreats & Gatherings" : "Retiros y encuentros",
        festivals: en ? "Festivals" : "Festivales",
        djs: en ? "DJs & Music" : "DJs y música",
        fire: en ? "Fire" : "Fuego",
        places: en ? "Places" : "Lugares",
        aerial: en ? "Aerial / Drone" : "Aéreo / Dron",
      } as Record<string, string>,
      selectAll: en ? "Select all" : "Marcar todas",
      clear: en ? "Clear" : "Quitar todas",
      otherLanguages: en ? "Spanish and Portuguese (optional)" : "Español y portugués (opcional)",
      otherLanguagesHelp: en
        ? "Leave a language empty and the site shows the English there."
        : "Deja un idioma vacío y el sitio muestra el inglés.",
      spanish: en ? "Spanish" : "Español",
      portuguese: en ? "Portuguese" : "Portugués",
      position: en ? "Where in the list" : "Posición en la lista",
      positionFirst: en ? "First" : "Primero",
      positionLast: en ? "After the others" : "Después de las demás",
      delete: en ? "Delete" : "Borrar",
      confirmDelete: en ? "Delete this for good?" : "¿Borrar esto para siempre?",
      cancel: en ? "Cancel" : "Cancelar",
      edit: en ? "Edit" : "Editar",
      close: en ? "Close" : "Cerrar",
      saving: en ? "Saving…" : "Guardando…",
      onSite: en ? "On the site" : "En el sitio",
      hidden: en ? "Hidden" : "Oculta",
      noPages: en ? "No page" : "Ninguna página",
      reviews: {
        addTitle: en ? "Add a review" : "Añadir una reseña",
        editTitle: en ? "Edit this review" : "Editar esta reseña",
        listTitle: en ? "All reviews" : "Todas las reseñas",
        empty: en ? "No reviews yet." : "Aún no hay reseñas.",
        quote: en ? "What they said" : "Lo que dijeron",
        quoteHelp: en ? "Paste it as they wrote it." : "Pégala tal como la escribieron.",
        name: en ? "Name and where they are from" : "Nombre y de dónde son",
        nameHelp: en
          ? "The first line under the review, for example “Quinton, Ireland”."
          : "La primera línea bajo la reseña, por ejemplo «Quinton, Irlanda».",
        service: en ? "Kind of service" : "Tipo de servicio",
        serviceHelp: en
          ? "The small line under the name. Tap one, or write your own."
          : "La línea pequeña bajo el nombre. Toca una o escribe la tuya.",
        pages: en ? "Show it on" : "Mostrar en",
        pagesHelp: en ? "Tick every page where this review belongs." : "Marca cada página donde va esta reseña.",
        first: en ? "Show it before the other reviews" : "Mostrarla antes que las demás reseñas",
        hide: en ? "Hide this review from the site" : "Ocultar esta reseña del sitio",
        preview: en ? "How it looks" : "Así se ve",
        save: en ? "Save review" : "Guardar reseña",
        add: en ? "Add review" : "Añadir reseña",
        saved: en ? "Saved. It is on the site within a minute." : "Guardado. Está en el sitio en menos de un minuto.",
        fromSite: en ? "Already on the site" : "Ya estaba en el sitio",
        quoteLocked: en
          ? "The words stay as they are. You can change the name, the service and the pages."
          : "Las palabras no cambian. Puedes cambiar el nombre, el servicio y las páginas.",
      },
      photos: {
        addTitle: en ? "Add photos" : "Añadir fotos",
        choose: en ? "Choose photos" : "Elegir fotos",
        chooseHelp: en
          ? "JPG, PNG or WebP. They are shrunk on your phone before they upload."
          : "JPG, PNG o WebP. Se reducen en tu móvil antes de subirlas.",
        preparing: (done: number, total: number) =>
          en ? `Uploading ${done} of ${total}…` : `Subiendo ${done} de ${total}…`,
        ready: (count: number) =>
          en ? `${count} ${count === 1 ? "photo" : "photos"} ready` : `${count} ${count === 1 ? "foto lista" : "fotos listas"}`,
        failed: (name: string) => (en ? `${name} did not upload.` : `${name} no se subió.`),
        remove: en ? "Remove" : "Quitar",
        pages: en ? "Put them on" : "Ponerlas en",
        pagesHelp: en ? "Tick every gallery that should show them." : "Marca cada galería donde deben verse.",
        tabs: en ? "Portfolio filters" : "Filtros del portafolio",
        tabsHelp: en
          ? "They always show under All. Tick the other filters too."
          : "Siempre salen en Todo. Marca también los otros filtros.",
        alt: en ? "Describe the photo (optional)" : "Describe la foto (opcional)",
        altHelp: en
          ? "For people who cannot see it, and for search engines. One short line."
          : "Para quien no puede verla y para los buscadores. Una línea corta.",
        creditTitle: en ? "Portfolio caption (optional)" : "Pie de portafolio (opcional)",
        creditHelp: en
          ? "Shown under the photo on the portfolio. Leave blank to hide."
          : "Se muestra bajo la foto en el portafolio. Déjalo vacío para no mostrarlo.",
        creditLocation: en ? "Location" : "Lugar",
        creditLocationHelp: en
          ? "Where it was taken, for example Rewild Festival, Portugal."
          : "Dónde se hizo, por ejemplo Rewild Festival, Portugal.",
        creditClient: en ? "Client" : "Cliente",
        creditClientHelp: en
          ? "Who it was for: a festival, artist, couple or brand."
          : "Para quién: un festival, artista, pareja o marca.",
        creditService: en ? "Service" : "Servicio",
        creditServiceNone: en ? "No service" : "Sin servicio",
        creditPreview: en ? "Preview" : "Vista previa",
        creditPreviewEmpty: en ? "Nothing yet." : "Todavía nada.",
        creditSave: en ? "Save caption" : "Guardar pie",
        creditSaved: en ? "Caption saved." : "Pie guardado.",
        positionHelp: en
          ? "“First” puts them before the older photos on those pages."
          : "«Primero» las pone antes que las fotos anteriores en esas páginas.",
        add: en ? "Add to the site" : "Añadir al sitio",
        added: (count: number) =>
          en
            ? `${count} ${count === 1 ? "photo" : "photos"} added. They show within a minute.`
            : `${count} ${count === 1 ? "foto añadida" : "fotos añadidas"}. Se ven en menos de un minuto.`,
        listTitle: en ? "All photos" : "Todas las fotos",
        empty: en ? "No photos here." : "No hay fotos aquí.",
        fromSite: en ? "Already on the site" : "Ya estaba en el sitio",
        hide: en ? "Hide this photo from the site" : "Ocultar esta foto del sitio",
        reset: en ? "Put it back as it was" : "Dejarla como estaba",
        changed: en ? "Changed" : "Cambiada",
        filterLabel: en ? "Show" : "Mostrar",
        filterAll: en ? "All photos" : "Todas las fotos",
        filterMine: en ? "Photos I added" : "Fotos que añadí",
        filterSite: en ? "Photos already on the site" : "Fotos que ya estaban en el sitio",
        filterHidden: en ? "Hidden photos" : "Fotos ocultas",
        siteNote: en
          ? "The picture stays as it is. You can change where it goes, its description and its place in the list, or hide it."
          : "La foto no cambia. Puedes cambiar dónde va, su descripción y su posición en la lista, o ocultarla.",
        editTitle: en ? "Where this photo goes" : "Dónde va esta foto",
        save: en ? "Save" : "Guardar",
        saved: en ? "Saved." : "Guardado.",
      },
      videos: {
        addTitle: en ? "Add a film" : "Añadir un vídeo",
        editTitle: en ? "Edit this film" : "Editar este vídeo",
        listTitle: en ? "All films" : "Todos los vídeos",
        empty: en ? "No films here." : "No hay vídeos aquí.",
        fromSite: en ? "Already on the site" : "Ya estaba en el sitio",
        hide: en ? "Hide this film from the site" : "Ocultar este vídeo del sitio",
        reset: en ? "Put it back as it was" : "Dejarlo como estaba",
        changed: en ? "Changed" : "Cambiado",
        filterLabel: en ? "Show" : "Mostrar",
        filterAll: en ? "All films" : "Todos los vídeos",
        filterMine: en ? "Films I added" : "Vídeos que añadí",
        filterSite: en ? "Films already on the site" : "Vídeos que ya estaban en el sitio",
        filterHidden: en ? "Hidden films" : "Vídeos ocultos",
        siteNote: en
          ? "The link and the cover stay as they are. You can change where it plays, its caption and its place in the list, or hide it."
          : "El enlace y la portada no cambian. Puedes cambiar dónde se reproduce, su pie de foto y su posición en la lista, o ocultarlo.",
        source: en ? "How to add it" : "Cómo añadirlo",
        sourceFile: en ? "Upload a film file" : "Subir un archivo de vídeo",
        sourceLink: en ? "YouTube or Instagram link" : "Enlace de YouTube o Instagram",
        file: en ? "Film file" : "Archivo de vídeo",
        fileHelp: en
          ? "MP4 or WebM, up to about 200 MB. The studio compresses it automatically when it can."
          : "MP4 o WebM, hasta unos 200 MB. El estudio lo comprime solo cuando puede.",
        fileChoose: en ? "Choose a film" : "Elegir un vídeo",
        fileChange: en ? "Choose another film" : "Elegir otro vídeo",
        fileUploading: en ? "Compressing and uploading…" : "Comprimiendo y subiendo…",
        fileReady: en ? "Film ready." : "Vídeo listo.",
        link: en ? "YouTube or Instagram link" : "Enlace de YouTube o Instagram",
        linkHelp: en
          ? "Paste the link to the film, a YouTube video or an Instagram reel."
          : "Pega el enlace del vídeo de YouTube o del reel de Instagram.",
        caption: en ? "Caption (optional)" : "Pie de foto (opcional)",
        captionHelp: en ? "A short line under the film." : "Una línea corta bajo el vídeo.",
        creditTitle: en ? "Portfolio caption (optional)" : "Pie de portafolio (opcional)",
        creditHelp: en
          ? "Shown under the film. Leave blank to hide."
          : "Se muestra bajo el vídeo. Déjalo vacío para no mostrarlo.",
        creditLocation: en ? "Location" : "Lugar",
        creditLocationHelp: en
          ? "Where it was filmed, for example Rewild Festival, Portugal."
          : "Dónde se grabó, por ejemplo Rewild Festival, Portugal.",
        creditClient: en ? "Client" : "Cliente",
        creditClientHelp: en
          ? "Who it was for: a festival, artist, couple or brand."
          : "Para quién: un festival, artista, pareja o marca.",
        creditService: en ? "Service" : "Servicio",
        creditServiceNone: en ? "No service" : "Sin servicio",
        creditPreview: en ? "Preview" : "Vista previa",
        creditPreviewEmpty: en ? "Nothing yet." : "Todavía nada.",
        creditSave: en ? "Save caption" : "Guardar pie",
        creditSaved: en ? "Caption saved." : "Pie guardado.",
        poster: en ? "Cover picture" : "Imagen de portada",
        posterHelp: en
          ? "The picture shown before it plays. Taken from the film when you upload one. Needed for Instagram links. For YouTube it is taken from the video if you skip it."
          : "La imagen que se ve antes de reproducir. Se toma del vídeo si lo subes. Hace falta para Instagram. En YouTube se toma del vídeo si no pones ninguna.",
        posterChoose: en ? "Choose a cover" : "Elegir portada",
        posterChange: en ? "Change the cover" : "Cambiar la portada",
        pages: en ? "Play it on" : "Mostrar en",
        pagesHelp: en
          ? "Tick every page where this film should play. Same pages as photos."
          : "Marca cada página donde debe verse. Las mismas páginas que las fotos.",
        sections: en ? "Portfolio sections" : "Secciones del portafolio",
        sectionsHelp: en
          ? "Shown when Portfolio is ticked. Film is the general film filter. Aerial / Drone is the aerial section that already exists. A film plays only in the sections you tick, not under All."
          : "Se muestra si marcas Portafolio. Vídeo es el filtro general. Aéreo / Dron es la sección aérea que ya existe. El vídeo sale solo en las secciones que marques, no en Todo.",
        sectionFilm: en ? "Film" : "Vídeo",
        save: en ? "Save film" : "Guardar vídeo",
        add: en ? "Add film" : "Añadir vídeo",
        saved: en ? "Saved. It is on the site within a minute." : "Guardado. Está en el sitio en menos de un minuto.",
      },
      workedWith: {
        title: en ? "Worked with" : "He trabajado con",
        intro: en
          ? "This strip appears on the homepage between Featured work and Kind words."
          : "Esta franja aparece en la portada entre Trabajo destacado y Reseñas.",
        show: en ? "Show on homepage" : "Mostrar en la portada",
        originalLogos: en ? "Show logos in original colours" : "Mostrar logos en sus colores originales",
        label: en ? "Section label (optional)" : "Etiqueta de la sección (opcional)",
        labelDefault: en ? "Worked with" : "Hemos trabajado con",
        clients: en ? "Clients" : "Clientes",
        empty: en ? "No clients yet." : "Aún no hay clientes.",
        add: en ? "Add client" : "Añadir cliente",
        save: en ? "Save" : "Guardar",
        drag: en ? "Drag to reorder" : "Arrastra para reordenar",
        name: en ? "Name" : "Nombre",
        shown: en ? "Show this name" : "Mostrar este nombre",
        link: en ? "Link (optional)" : "Enlace (opcional)",
        logo: en ? "Logo (optional)" : "Logo (opcional)",
        addLogo: en ? "Add" : "Añadir",
        removeLogo: en ? "Remove" : "Quitar",
      },
      journal: {
        title: en ? "Journal" : "Journal",
        new: en ? "New post" : "Nueva guía",
        list: en ? "All posts" : "Todas las guías",
        builtIn: en ? "Built in" : "Integrada",
        draft: en ? "Draft" : "Borrador",
        published: en ? "Published" : "Publicada",
        english: en ? "English" : "Inglés",
        spanish: en ? "Spanish" : "Español",
        portuguese: en ? "Portuguese" : "Portugués",
        titleLabel: en ? "Title" : "Título",
        descriptionLabel: en ? "Short description" : "Descripción corta",
        keywordsLabel: en ? "Keywords" : "Palabras clave",
        bodyLabel: en ? "Body" : "Cuerpo",
        slugLabel: en ? "Web address" : "Dirección web",
        coverLabel: en ? "Cover photo" : "Foto de portada",
        coverAltLabel: en ? "Cover alt text" : "Texto alternativo de portada",
        dateLabel: en ? "Date" : "Fecha",
        serviceLabel: en ? "Related service" : "Servicio relacionado",
        statusLabel: en ? "Status" : "Estado",
        preview: en ? "Preview" : "Vista previa",
        charCount: (value: number) => (en ? `${value} characters` : `${value} caracteres`),
        languagesFilled: en ? "Languages filled" : "Idiomas completos",
        englishMissing: (missing: Array<"title" | "description" | "body" | "slug">) => {
          const names = {
            title: en ? "a title" : "un título",
            description: en ? "a short description" : "una descripción corta",
            body: en ? "a body" : "un cuerpo",
            slug: en ? "a web address" : "una dirección web",
          } as const;
          const list = joinList(
            missing.map((key) => names[key]),
            en,
          );
          return en ? `English still needs ${list}.` : `En inglés aún falta ${list}.`;
        },
        slugMissing: (language: string) =>
          en ? `${language} needs a web address.` : `${language} necesita una dirección web.`,
        slugInUse: en ? "That web address is already in use." : "Esa dirección web ya está en uso.",
        saveFailed: (reason: string) =>
          en ? `It could not be saved. ${reason}` : `No se pudo guardar. ${reason}`,
        save: en ? "Save" : "Guardar",
        saved: en ? "Saved. The site updates in a few seconds." : "Guardado. La web se actualiza en unos segundos.",
        noPosts: en ? "No posts yet." : "Todavía no hay guías.",
        confirmDelete: en ? "Delete this post?" : "¿Borrar esta guía?",
        maxHint: en ? "Aim for 150 to 160 characters." : "Objetivo de 150 a 160 caracteres.",
      },
      profile: {
        title: en ? "One-page profile" : "Perfil de una página",
        intro: en
          ? "Fill this for hotels, retreat centres and festivals. Prices always come from the site. Leave fields empty until you are ready."
          : "Rellénalo para hoteles, centros de retiro y festivales. Los precios salen siempre del sitio. Deja campos vacíos hasta que estés lista.",
        publish: en ? "Publish profile" : "Publicar perfil",
        publishHelp: en
          ? "Off by default. While off, the page returns 404."
          : "Apagado por defecto. Si está apagado, la página da 404.",
        positioning: en ? "Positioning sentence" : "Frase de posicionamiento",
        positioningHelp: en ? "One line under your name." : "Una línea bajo tu nombre.",
        bio: en ? "Short bio" : "Bio corta",
        bioHelp: en ? "Two or three sentences." : "Dos o tres frases.",
        portrait: en ? "Portrait photo (optional)" : "Foto de retrato (opcional)",
        portraitNone: en ? "No portrait" : "Sin retrato",
        photos: en ? "Photo strip (3 to 4)" : "Franja de fotos (3 a 4)",
        photosHelp: en
          ? "Pick from portfolio photos. Captions show when a photo already has one."
          : "Elige fotos del portafolio. El pie aparece si la foto ya tiene uno.",
        photosCount: en
          ? "Pick 3 or 4 photos, or leave the strip empty."
          : "Elige 3 o 4 fotos, o deja la franja vacía.",
        services: en ? "What I offer" : "Qué ofrezco",
        servicesHelp: en
          ? "Tick the services to list. Prices come from the site. One-line descriptions default to each service page intro."
          : "Marca los servicios a listar. Los precios salen del sitio. La descripción de una línea usa por defecto la intro de cada página de servicio.",
        serviceDescription: en ? "One-line description (optional)" : "Descripción de una línea (opcional)",
        testimonials: en ? "Kind words (max 2)" : "Palabras amables (máx. 2)",
        testimonialsHelp: en
          ? "Pick from existing reviews. Leave empty to hide the block."
          : "Elige entre las reseñas existentes. Déjalo vacío para ocultar el bloque.",
        terms: en ? "Terms line" : "Línea de condiciones",
        showInstagram: en ? "Show Instagram" : "Mostrar Instagram",
        view: en ? "View profile" : "Ver perfil",
        english: en ? "English" : "Inglés",
        spanish: en ? "Spanish" : "Español",
        portuguese: en ? "Portuguese" : "Portugués",
        save: en ? "Save" : "Guardar",
        saved: en ? "Saved. The site updates in a few seconds." : "Guardado. La web se actualiza en unos segundos.",
        serviceNames: {
          retreats: en ? "Retreats and gatherings" : "Retiros y encuentros",
          festivals: en ? "Festivals and artists" : "Festivales y artistas",
          places: en ? "Places and stays" : "Lugares y alojamientos",
          elopements: en ? "Elopements and small weddings" : "Elopements y bodas pequeñas",
          portraits: en ? "Portraits" : "Retratos",
          drone: en ? "Drone add-on" : "Complemento de drone",
        } as Record<string, string>,
      },
      errors: {
        quote: en ? "Paste the review first." : "Pega primero la reseña.",
        pages: en ? "Tick at least one page." : "Marca al menos una página.",
        sections: en ? "Tick at least one portfolio section." : "Marca al menos una sección del portafolio.",
        missing: en ? "That item is no longer here." : "Eso ya no está aquí.",
        full: en ? "There is no room for more. Delete an old one." : "No hay espacio para más. Borra una antigua.",
        link: en
          ? "That is not a YouTube or Instagram link."
          : "Ese no es un enlace de YouTube o Instagram.",
        poster: en
          ? "Instagram films need a cover picture."
          : "Los vídeos de Instagram necesitan una imagen de portada.",
        posterFetch: en
          ? "The cover could not be taken from YouTube. Choose a cover picture."
          : "No se pudo tomar la portada de YouTube. Elige una imagen de portada.",
        videoFile: en
          ? "Choose a film file first."
          : "Elige primero un archivo de vídeo.",
        videoUpload: en
          ? "The film could not be uploaded. Try a smaller MP4."
          : "No se pudo subir el vídeo. Prueba un MP4 más pequeño.",
        logoUpload: en
          ? "The logo could not be uploaded. Use PNG, JPG, SVG or WebP up to 1 MB."
          : "No se pudo subir el logo. Usa PNG, JPG, SVG o WebP de hasta 1 MB.",
        url: en ? "Use a valid https URL." : "Usa una URL válida con https.",
        photos: en ? "Choose at least one photo first." : "Elige primero al menos una foto.",
        save: en ? "It could not be saved." : "No se pudo guardar.",
      },
    },
    errors: {
      password: en ? "The password does not match." : "La contraseña no coincide.",
      wholeEuros: (label: string) =>
        en ? `Enter a whole-euro price for ${label}.` : `Escribe un precio en euros enteros para ${label}.`,
      rushPercent: (label: string) =>
        en
          ? `Enter a whole rush percentage from 0 to 100 for ${label}.`
          : `Escribe un porcentaje urgente entero de 0 a 100 para ${label}.`,
      prices: en ? "The prices could not be saved." : "No se pudieron guardar los precios.",
      promoName: en ? "Give the promotion a name." : "Ponle un nombre a la promoción.",
      promoAmount: en ? "The discount has to be a whole number." : "El descuento tiene que ser un número entero.",
      promoPercent: en ? "The percent can be 90 at most." : "El porcentaje puede ser como mucho 90.",
      promoFixed: en ? "That euro discount is too large." : "Ese descuento en euros es demasiado grande.",
      promoDates: en ? "Enter the start date and the end date." : "Pon la fecha de inicio y la de fin.",
      promoOrder: en ? "The end date has to be the same as or after the start." : "La fecha final tiene que ser igual o posterior a la de inicio.",
      promoTargets: en ? "Choose the sessions, or mark all of them." : "Elige las sesiones o marca todas.",
      promoCode: en ? "The code can use letters, numbers and hyphens." : "El código puede usar letras, números y guiones.",
      promoSave: en ? "The promotion could not be saved." : "No se pudo guardar la promoción.",
      stay: en ? "Check the city, the country and the dates." : "Revisa la ciudad, el país y las fechas.",
      staySave: en ? "The stay could not be saved." : "No se pudo guardar la estancia.",
      bookingKind: en ? "Choose meeting, session or event." : "Elige reunión, sesión o evento.",
      bookingStatus: en ? "Choose a status." : "Elige un estado.",
      bookingTitle: en ? "Write a title." : "Escribe un título.",
      bookingWhen: en ? "Check the date and the times." : "Revisa la fecha y las horas.",
      bookingEnd: en ? "The end time has to be after the start." : "La hora final tiene que ser posterior a la de inicio.",
      bookingFull: en ? "The calendar is full. Delete an old booking." : "La agenda está llena. Borra una cita antigua.",
      bookingMissing: en ? "That booking is no longer on the calendar." : "Esa cita ya no está en la agenda.",
      bookingSave: en ? "The booking could not be saved." : "No se pudo guardar la cita.",
      googlePartial: (message: string) =>
        en
          ? `Saved in the studio. Google did not update: ${message}`
          : `Guardada en el estudio. Google no se actualizó: ${message}`,
      settingsInvalid: en ? "These calendar settings are not valid." : "Estos ajustes de la agenda no son válidos.",
      settingsCheck: en
        ? "Check the booking types, the hours and the booking limits."
        : "Revisa los tipos de cita, el horario y los límites de reserva.",
      settingsSave: en ? "The settings did not save." : "No se pudieron guardar los ajustes.",
      clientId: en
        ? "Paste the Google Cloud Client ID into the Client ID field."
        : "Pega el Client ID de Google Cloud en la casilla Client ID.",
      redirectUrl: en ? "The return address has to be a full web address." : "La dirección de vuelta tiene que ser una dirección web completa.",
      redirectPath: en
        ? "The return address has to end in /api/admin/google/callback."
        : "La dirección de vuelta tiene que terminar en /api/admin/google/callback.",
      secretSave: en ? "The Client secret could not be saved." : "No se pudo guardar el Client secret.",
      secretMissing: en
        ? "Paste the Google Cloud Client secret into the Client secret field."
        : "Pega el Client secret de Google Cloud en la casilla Client secret.",
      googleSave: en ? "The Google setup was not saved." : "No se guardó la configuración de Google.",
      inboundUrl: en
        ? "The incoming URL has to be an https calendar address."
        : "La URL de entrada tiene que ser una dirección https del calendario.",
      inboundRead: en
        ? "The incoming URL is saved, but that calendar did not answer."
        : "La URL de entrada quedó guardada, pero ese calendario no respondió.",
      timingPhrase: (label: string, example: string) =>
        en
          ? `Keep “${label}” to a short phrase, like “${example}”.`
          : `Deja «${label}» en una frase corta, como «${example}».`,
      deliveryLine: (locale: string, label: string) =>
        en
          ? `Shorten the ${locale} delivery line for ${label}.`
          : `Acorta el plazo en ${locale} de ${label}.`,
      localeName: {
        en: en ? "English" : "inglés",
        es: en ? "Spanish" : "español",
        pt: en ? "Portuguese" : "portugués",
      },
    },
  };
}

export type StudioCopy = ReturnType<typeof studioCopy>;

export function inquiryWhen(when: string, t: StudioCopy) {
  if (when === "Fecha flexible" || when === "Flexible") return t.inquiries.flexible;
  if (when.startsWith("Flexible, ")) return `${t.inquiries.flexible}, ${when.slice("Flexible, ".length)}`;
  if (when === "Sin fecha") return t.inquiries.noDate;
  const flexibleRange = /^Fecha flexible, del (.+) al (.+)$/.exec(when);
  if (flexibleRange) return `${t.inquiries.flexible}, ${t.inquiries.range(flexibleRange[1], flexibleRange[2])}`;
  const range = /^Del (.+) al (.+)$/.exec(when);
  if (range) {
    const text = t.inquiries.range(range[1], range[2]);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  return when;
}
