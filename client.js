const ws = new WebSocket('ws://localhost:8080');

ws.onmessage = async ({ data }) => {
    const { file } = JSON.parse(data);
    if (!file?.endsWith('.js')) return location.reload();

    try {
        await import(`./src/${file}?t=${Date.now()}`);
        console.log(`${file} hot updated`);
    } catch (error) {
        console.error('Error handling hot update:', error);
    }
};