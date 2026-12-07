# Privacidad y datos demo

## Datos ficticios

- Los clientes usan alias y correos en el dominio reservado **example.com**.
- No hay nombres, direcciones, teléfonos ni documentos reales.
- El dashboard y los reportes usan agregados ficticios.

## Redacción de PII

En producción:

1. No envíes correos completos al frontend si no son necesarios.
2. Redacta el local part (`r***@example.com`) o usa un identificador interno.
3. Limita los campos de `Client` a los necesarios para la vista.
4. No registres PII en logs ni en analytics.
5. Documenta la retención y el consentimiento.

El contrato OpenAPI marca `Client.email` como correo ficticio y añade `x-privacy` con la política de la demo.

## Almacenamiento local

`localStorage` guarda únicamente:

- Carrito (`gq-store-state-v1`).
- Brillo y contraste.

No se guardan datos personales ni tokens. La app no usa cookies de seguimiento.

## Backend real

Si conectas una API, aplica minimización, control de acceso, cifrado en tránsito y redacción de PII. La demo no autentica ni procesa pagos.

Ver también: [Integración](integration.md) · [Licencias](licenses.md) · [Seguridad](../SECURITY.md).
