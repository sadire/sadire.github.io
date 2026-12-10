// =============================================================
//  content.js — Contenido general del sitio
//  Edita este archivo para cambiar nombre, bio, CV, idiomas, etc.
// =============================================================

window.PORTFOLIO_CONTENT = {

  "site": {
    "name": "Samuel Díaz Reyes",
    "tagline": { "en": "Game Designer & Producer", "es": "Game Designer & Producer" }
  },

  "nav": {
    "projects": { "en": "Projects", "es": "Proyectos" },
    "levels":   { "en": "Levels",   "es": "Niveles"   },
    "about":    { "en": "About",    "es": "Sobre mí"  },
    "resume":   { "en": "Resume",   "es": "CV"        }
  },

  "home": {
    "title": { "en": "Work", "es": "Trabajo" },
    "intro": {
      "en": [
        "Hello!",
        "I'm Samuel, a Unity/Unreal Technical and Level Designer, currently working as Lead Designer at Casual Brothers.",
        "These are projects that I kinda like. And that I'm allowed to show. <3"
      ],
      "es": [
        "¡Hola!",
        "Soy Samuel, Technical y Level Designer en Unity/Unreal, actualmente Lead Designer en Casual Brothers.",
        "Estos son proyectos que me gustan bastante. Y que puedo enseñar. <3"
      ]
    }
  },

  "levels": {
    // true = enlace "Levels" en la barra; false = la página solo se abre por URL directa (/levels.html)
    "showInNav": true,
    "title": { "en": "Levels", "es": "Niveles" },
    "intro": {
      "en": ["Levels I've designed, grouped by game, with a bit of the thinking behind each one."],
      "es": ["Niveles que he diseñado, agrupados por juego, con un poco del razonamiento detrás de cada uno."]
    },
    "empty": { "en": "Levels coming soon.", "es": "Niveles próximamente." },
    // Bloque "cómo trabajo" bajo la lista de juegos. Un paso por elemento.
    // show: false = el bloque no se muestra (poner true para activarlo)
    "process": {
      "show": false,
      "title": { "en": "How I work", "es": "Cómo trabajo" },
      "steps": {
        "en": [
          "I start with simplified areas.",
          "I test the layout and iterate in graybox. First I play it myself to understand what fails.",
          "Then I pass it to other designers and watch how they play.",
          "I adjust and repeat as many times as needed.",
          "Once it works, I close the level until the art phase."
        ],
        "es": [
          "Empiezo con áreas simplificadas.",
          "Pruebo el layout e itero en graybox. Primero lo juego yo para entender qué falla.",
          "Después se lo paso a otros diseñadores y observo cómo juegan.",
          "Ajusto y repito tantas veces como haga falta.",
          "Cuando funciona, doy el nivel por cerrado hasta la fase de arte."
        ]
      }
    }
  },

  "categories": {
    "professional": { "en": "Professional",             "es": "Profesional"             },
    "independent":  { "en": "Other Projects",           "es": "Otros proyectos" },
    "gamejams":     { "en": "Game Jams & Student Work", "es": "Game Jams y proyectos académicos" }
  },

  "about": {
    "title": { "en": "About", "es": "Sobre mí" },
    "photo": "assets/images/about/photo.jpg",
    "bio": [
      {
        "en": "I'm a game designer and producer from Las Palmas de Gran Canaria. Right now I work as Lead Designer and Producer at Casual Brothers, coordinating an 8-person team on a co-op multiplayer project.",
        "es": "Soy diseñador y productor de videojuegos de Las Palmas de Gran Canaria. Actualmente trabajo como Lead Designer y productor en Casual Brothers, coordinando un equipo de 8 personas en un proyecto cooperativo multijugador."
      },
      {
        "en": "Before that I spent over three years at No Brakes Games as a Technical Designer, prototyping levels and systems and running QA. I've also worked in VR: a few months at Sala Scala building a suite of multiplayer VR apps.",
        "es": "Antes pasé más de tres años en No Brakes Games como technical designer, prototipando niveles y sistemas y llevando el QA. También he trabajado en VR: unos meses en Sala Scala construyendo una suite de aplicaciones VR multijugador."
      },
      {
        "en": "What I care about most is the player experience: creating moments people remember and cutting down friction wherever I find it. My QA background also gave me an eye for quality, so I spot the rough edges early and polish until they're gone.",
        "es": "Lo que más me importa es la experiencia del jugador: crear momentos que se recuerden y reducir la fricción allá donde la encuentre. Mi background en QA me ha dado además un ojo para la calidad: detecto pronto los bordes sin pulir y no paro hasta quitarlos."
      }
    ],
    "skills": ["Game Design", "Production", "Prototyping", "Unity", "Unreal Engine", "FMOD", "QA"],
    "contact": {
      "email":    "sadire.95@gmail.com",
      "linkedin": "https://www.linkedin.com/in/samuel-diazreyes"
    }
  },

  "resume": {
    "title":    { "en": "Resume",       "es": "Currículum"    },
    "download": { "en": "Download PDF", "es": "Descargar PDF" },
    "pdf": "resume.pdf",
    "sections": [
      {
        "title": { "en": "Experience", "es": "Experiencia" },
        "items": [
          {
            "title":    "Game Designer & Producer",
            "subtitle": "Casual Brothers Ltd",
            "date":     "Feb 2025 — Present",
            "description": {
              "en": "Design direction and production planning for an 8-person team on a co-op multiplayer project.",
              "es": "Dirijo la visión de diseño y la planificación de producción de un equipo de 8 personas en un proyecto cooperativo multijugador."
            }
          },
          {
            "title":    "Game Developer",
            "subtitle": "Sala Scala",
            "date":     "Nov 2024 — Feb 2025",
            "description": {
              "en": "Implemented VR mechanics for escape-room attractions and coordinated with academic partners.",
              "es": "Implementé mecánicas VR para atracciones de escape room y coordiné con socios académicos."
            }
          },
          {
            "title":    "Technical Designer / QA",
            "subtitle": "No Brakes Games",
            "date":     "May 2021 — Nov 2024",
            "description": {
              "en": "Level and systems prototyping, scene maintenance, and quality assurance (QA).",
              "es": "Prototipado de niveles y sistemas, mantenimiento de escenas y control de calidad (QA)."
            }
          },
          {
            "title":    "Independent Developer",
            "subtitle": "itch.io",
            "date":     "May 2021 — Feb 2023",
            "description": {
              "en": "Made and published three game prototypes, handling development and QA.",
              "es": "Creé y publiqué tres prototipos de juegos, encargándome del desarrollo y el QA."
            }
          }
        ]
      },
      {
        "title": { "en": "Education", "es": "Formación" },
        "items": [
          {
            "title":    "Universal Arts School",
            "subtitle": "",
            "date":     "2020 — 2021",
            "description": {
              "en": "Dual Master in Game Design & Programming.",
              "es": "Doble Máster en Diseño y Programación de Videojuegos."
            }
          },
          {
            "title":    "Universidad de La Laguna",
            "subtitle": "",
            "date":     "2016 — 2020",
            "description": {
              "en": "B.A. in Conservation & Restoration.",
              "es": "Grado en Conservación y Restauración."
            }
          }
        ]
      },
      {
        "title": { "en": "Skills", "es": "Aptitudes" },
        "items": [
          {
            "title":    "",
            "subtitle": "",
            "date":     "",
            "description": {
              "en": "Game Design · Production · Prototyping · Unity · Unreal · FMOD · QA",
              "es": "Game Design · Producción · Prototipado · Unity · Unreal · FMOD · QA"
            }
          }
        ]
      },
      {
        "title": { "en": "Languages", "es": "Idiomas" },
        "items": [
          {
            "title":    "Español",
            "subtitle": "",
            "date":     "",
            "description": { "en": "Native", "es": "Nativo" }
          },
          {
            "title":    "English",
            "subtitle": "",
            "date":     "",
            "description": { "en": "Full professional", "es": "Profesional completo" }
          }
        ]
      },
      {
        "title": { "en": "Volunteering", "es": "Voluntariado" },
        "items": [
          {
            "title":    "ACDEV",
            "subtitle": "Asociación Canaria de Desarrolladores de Videojuegos",
            "date":     "",
            "description": {
              "en": "Vice President of the Canary Islands game-dev association.",
              "es": "Vicepresidente de la asociación canaria de desarrolladores de videojuegos."
            }
          }
        ]
      }
    ]
  },

  "footer": {
    "text": { "en": "© 2026 Samuel Díaz Reyes", "es": "© 2026 Samuel Díaz Reyes" }
  }

};
