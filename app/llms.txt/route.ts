import { NextResponse } from "next/server";

export async function GET() {
  const content = `# Numination
> Workspace de inteligencia artificial para desarrollo de software. Reúne Chat y Coder con contexto de proyectos en un mismo entorno.

## Producto
- [Sitio principal](https://numination.app/)
- [Chat](https://numination.app/chat)
- [Coder](https://numination.app/coder)
- [Planes y créditos](https://numination.app/chat?view=plans)
- [Conectores](https://numination.app/chat?view=connectors)

## Recursos
- [Documentación](https://numination.app/docs/)
- [Estado del servicio](https://numination.app/status/)
- [Privacidad](https://numination.app/privacidad)
- [Términos](https://numination.app/terminos)
- [Sitemap](https://numination.app/sitemap.xml)

Numination no ofrece módulos independientes de Lesson, Grades ni Classroom. La información de disponibilidad de proveedores, planes y funciones debe consultarse en la aplicación y su documentación oficial.
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
