export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Método no permitido" });
    }

    const { texto } = req.body;

    if (!texto) {
        return res.status(400).json({ error: "Falta el texto a procesar" });
    }

    try {
        const respuesta = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": process.env.API_KEY, // Variable de entorno, NUNCA en el código
                "anthropic-version": "2023-06-01"
            },
            body: JSON.stringify({
                model: "claude-haiku-4-5",
                max_tokens: 1024,
                messages: [
                    { role: "user", content: texto }
                ]
            })
        });

        const data = await respuesta.json();

        if (data.error) {
            return res.status(500).json({ error: data.error.message });
        }

        const resultado = data.content
            .map(bloque => (bloque.type === "text" ? bloque.text : ""))
            .join("\n");

        res.status(200).json({ resultado });
    } catch (err) {
        console.error("Error al consumir la API:", err);
        res.status(500).json({ error: "Error al conectar con el servicio en la nube" });
    }
}