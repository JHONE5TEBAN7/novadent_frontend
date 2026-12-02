# NovaDent

## Sistema web para la gestión de una clínica odontológica

<div align="center">

**Proyecto académico**

**Institución:** Institución Universitaria Salazar y Herrera.
**Programa:**  Ingenieria de Sistemas.
**Asignatura:** Lenguaje de programación para la web.
**Docente:** Andres Felipe Diaz Monsalve. 
**Integrantes:** Jhon Esteban Cossio, Juan David Renjifo, Anderson Montoya, Jean Pool Builes.

</div>

---

## Resumen

NovaDent es la interfaz web de un sistema de apoyo a la gestión de una clínica odontológica. El proyecto organiza tareas frecuentes como la consulta de citas, el seguimiento de pacientes y la visualización del equipo clínico. La interfaz presenta opciones distintas según el rol del usuario e incluye herramientas para consultar la agenda por fecha y estado.

Esta entrega corresponde al **frontend** de la aplicación. Puede ejecutarse con datos de demostración almacenados en el navegador o configurarse para consumir una API externa. La persistencia y las reglas definitivas de negocio dependen del backend conectado.

**Palabras clave:** odontología, gestión de citas, pacientes, aplicación web, React.

## 1. Introducción

La coordinación de citas y la consulta de información clínica requieren herramientas claras para los diferentes perfiles que participan en una clínica odontológica. NovaDent propone una interfaz centralizada desde la cual administradores, personal de recepción, odontólogos y pacientes acceden a las funciones permitidas para su rol.

El proyecto se desarrolla como una aplicación web adaptable a distintos tamaños de pantalla. Su estructura separa las páginas, los componentes visuales, los servicios de datos y los estilos, lo que facilita el mantenimiento y la integración con un backend.

## 2. Planteamiento del problema

La gestión desarticulada de citas y datos de pacientes puede dificultar la consulta de la agenda diaria, el seguimiento de las atenciones y la coordinación entre el equipo clínico y administrativo. Se requiere una interfaz que reúna estas actividades y presente la información de forma organizada, según las responsabilidades de cada usuario.

## 3. Objetivos

### 3.1 Objetivo general

Desarrollar una interfaz web para apoyar la gestión de citas odontológicas y la consulta de información relacionada con pacientes y profesionales de una clínica.

### 3.2 Objetivos específicos

- Presentar una vista de inicio con información y accesos acordes al rol del usuario.
- Facilitar la consulta y organización de citas por fecha, estado y perfil profesional.
- Proporcionar vistas para consultar pacientes y odontólogos.
- Mantener una interfaz adaptable y ofrecer temas claro y oscuro.
- Separar la interfaz de la capa de acceso a datos para facilitar la integración con una API.

## 4. Alcance

La aplicación incluye las siguientes vistas y funciones de interfaz:

- **Dashboard:** resumen de agenda y accesos rápidos.
- **Citas:** consulta, búsqueda y filtrado; las acciones disponibles dependen del rol.
- **Pacientes:** consulta y, para los roles autorizados en la interfaz, gestión de registros.
- **Odontólogos:** consulta y gestión para los perfiles correspondientes.
- **Usuarios:** vista administrativa de usuarios.
- **Perfil del paciente:** consulta y actualización de información de contacto.
- **Autenticación y navegación protegida por rol** en la interfaz.
- **Tema claro y oscuro** y diseño adaptable a pantallas móviles y de escritorio.

El frontend no reemplaza la validación de permisos, la autenticación ni la persistencia que deben implementarse en el servidor. La autorización definitiva debe ser aplicada también por el backend.

## 5. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| React 18 | Construcción de interfaces mediante componentes |
| Vite 6 | Servidor de desarrollo y compilación |
| React Router DOM | Navegación entre vistas |
| React Calendar | Componentes de calendario |
| Lucide React | Iconografía |
| react-phone-number-input | Captura y formato de teléfonos |
| CSS | Estilos, diseño adaptable y temas |

## 6. Organización del proyecto

```text
src/
├── assets/       Recursos gráficos
├── components/   Componentes reutilizables de interfaz
├── context/      Estado compartido de autenticación
├── pages/        Vistas principales de la aplicación
├── services/     Acceso a datos simulados o a la API
├── styles/       Variables, estilos globales y estilos de componentes
├── App.jsx       Rutas y control de acceso de la interfaz
└── main.jsx      Punto de entrada de React
```

Los servicios de `src/services/` seleccionan entre datos de demostración y solicitudes HTTP según la variable `VITE_USE_MOCKS`.

## 7. Requisitos

- Node.js 20.19 o superior, o Node.js 22.12 o superior.
- npm.
- Un navegador web actualizado.
- Para usar datos reales, una API compatible y accesible desde la aplicación.

## 8. Instalación y ejecución

Desde la carpeta del proyecto, instalar las dependencias:

```bash
npm install
```

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Vite muestra en la terminal la dirección local de la aplicación; normalmente es `http://localhost:5173`.

### 8.1 Compilación de producción

Generar los archivos de producción:

```bash
npm run build
```

Previsualizar localmente la compilación:

```bash
npm run preview
```

## 9. Configuración de datos

El archivo `.env.example` contiene las variables de referencia. Para una configuración local, crear `.env.local` en la raíz del proyecto:

```env
VITE_API_URL=http://localhost:3000
VITE_USE_MOCKS=true
```

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. Se requiere al desactivar los datos simulados. |
| `VITE_USE_MOCKS` | Con valor `true`, usa datos de demostración en el navegador. Con valor `false`, envía solicitudes a la API configurada. |

Los datos simulados se guardan en el almacenamiento local del navegador y no representan una base de datos compartida. Las rutas HTTP empleadas por los servicios son convenciones del frontend y deben coincidir con las rutas habilitadas por el backend antes de usar `VITE_USE_MOCKS=false`.

## 10. Perfiles de usuario

La interfaz contempla los siguientes roles:

- **Administrador:** acceso a vistas administrativas, equipo clínico, usuarios y agenda.
- **Recepción:** acceso a la agenda y a la gestión de pacientes disponible para este perfil.
- **Odontólogo:** consulta de su agenda y de los pacientes relacionados con sus citas.
- **Paciente:** consulta de sus citas, odontólogos y perfil personal.

La disponibilidad de las opciones en el frontend mejora la experiencia de uso, pero no constituye por sí misma una medida de seguridad. El servidor debe comprobar el rol y la propiedad de cada recurso.

## 11. Consideraciones académicas y técnicas

- Este repositorio contiene la aplicación frontend; no incluye la implementación del servidor ni el esquema de base de datos.
- No se deben incluir contraseñas reales, tokens, claves privadas ni datos personales de pacientes en el repositorio.
- Las cuentas y registros de demostración deben utilizarse únicamente en entornos de prueba.
- Para una entrega académica, completar los campos institucionales de la portada y agregar las referencias o anexos que solicite la asignatura.

## 12. Licencia y uso

Proyecto desarrollado con fines académicos. Los términos de distribución o reutilización deben definirse de acuerdo con las indicaciones de la institución y de sus integrantes.
