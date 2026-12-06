const tableBody = document.querySelector('#price-table-body');
const cardPrices = document.querySelectorAll('.product-card__price-value[data-code]');
const status = document.querySelector('#prices-status');
const updated = document.querySelector('#prices-updated');
let loading = false;

async function loadPrices() {
    if (loading) return;
    loading = true;
    status.textContent = 'Загрузка цен...';
    try {
        const response = await fetch('http://127.0.0.1:8000/prices', {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const result = await response.json();
        if (!Array.isArray(result?.data) || !result.data.every(product =>
            product && typeof product.name === 'string' &&
            typeof product.code === 'string' && Number.isFinite(product.price))) {
            throw new Error('Некорректный формат данных');
        }

        if (tableBody) {
            const rows = document.createDocumentFragment();
            for (const product of result.data) {
                const row = document.createElement('tr');
                const values = [product.name, product.code, product.price + ' ALL'];
                const alignments = ['left', 'center', 'right'];
                values.forEach((value, index) => {
                    const cell = row.insertCell();
                    cell.className = 'price-table__cell price-table__cell--' + alignments[index];
                    cell.textContent = value;
                });
                rows.append(row);
            }
            tableBody.replaceChildren(rows);
        }

        for (const price of cardPrices) {
            const product = result.data.find(item => item.code === price.dataset.code);
            price.textContent = product ? product.price + ' ALL' : '—';
        }
        updated.textContent = new Date().toLocaleTimeString('ru-RU', {
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
        status.textContent = '';
    } catch (error) {
        status.textContent = error.name === 'TimeoutError'
            ? 'Сервер не ответил за 10 секунд.'
            : 'Ошибка загрузки цен: ' + error.message;
    } finally {
        loading = false;
    }
}

loadPrices();
setInterval(loadPrices, 90 * 1000);
