class PrintTemplateGenerator {
    static async loadTemplate(templatePath) {
        try {
            const response = await fetch(templatePath);
            if (!response.ok) {
                throw new Error(`Failed to load template: ${templatePath} (${response.status}: ${response.statusText})`);
            }
            return await response.text();
        } catch (error) {
            console.error('Error loading template:', error);
            return null;
        }
    }

    static replaceTemplateVariables(template, variables) {
        let result = template;
        for (const [key, value] of Object.entries(variables)) {
            const regex = new RegExp(`{{${key}}}`, 'g');
            result = result.replace(regex, value);
        }
        return result;
    }

    static formatRate(rate) {
        return rate ? rate.toFixed(4) : 'N/A';
    }

    static async generateCurrentRatesPrint(currentRates) {
        const template = `<!DOCTYPE html>
<html>
<head>
    <title>Kursy walut - {{timestamp}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
        th { background-color: #f0f0f0; font-weight: bold; }
    </style>
</head>
<body>
    <h2>Kursy walut</h2>
    <p>Data wydruku: {{timestamp}}</p>
    <table>
        <thead>
            <tr>
                <th>Waluta</th>
                <th>Kod</th>
                <th>Kurs NBP</th>
                <th>Kurs kupna</th>
                <th>Kurs sprzedaży</th>
                <th>Data</th>
            </tr>
        </thead>
        <tbody>
            {{rates}}
        </tbody>
    </table>
</body>
</html>`;
        if (!template) return null;

        const timestamp = new Date().toLocaleString('pl-PL');
        
        const ratesHtml = currentRates.map(rate => `
            <tr>
                <td>${rate.currency}</td>
                <td>${rate.code}</td>
                <td>${this.formatRate(rate.nbpRate)} PLN</td>
                <td>${rate.buyRate ? this.formatRate(rate.buyRate) + ' PLN' : 'Brak skupu'}</td>
                <td>${this.formatRate(rate.sellRate)} PLN</td>
                <td>${new Date(rate.effectiveDate).toLocaleDateString('pl-PL')}</td>
            </tr>
        `).join('');

        const variables = {
            timestamp: timestamp,
            rates: ratesHtml
        };

        return this.replaceTemplateVariables(template, variables);
    }

    static async generateHistoryRatesPrint(historicalData, selectedDate) {
        const template = `<!DOCTYPE html>
<html>
<head>
    <title>Historia kursów {{currency}} - {{selectedDate}}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
        th { background-color: #f0f0f0; font-weight: bold; }
    </style>
</head>
<body>
    <h2>Historia kursów {{currency}} ({{currencyCode}})</h2>
    <p>Data wydruku: {{timestamp}}</p>
    <p>Ostatnie 14 dni przed: {{selectedDate}}</p>
    <table>
        <thead>
            <tr>
                <th>Data</th>
                <th>Kurs NBP</th>
                <th>Kurs kupna</th>
                <th>Kurs sprzedaży</th>
            </tr>
        </thead>
        <tbody>
            {{rates}}
        </tbody>
    </table>
</body>
</html>`;
        if (!template) return null;

        const timestamp = new Date().toLocaleString('pl-PL');
        
        const ratesHtml = historicalData.rates.slice().reverse().map(rate => `
            <tr>
                <td class="date-cell">${new Date(rate.date).toLocaleDateString('pl-PL')}</td>
                <td class="rate-value">${this.formatRate(rate.nbpRate)} PLN</td>
                <td class="rate-value">${rate.buyRate ? this.formatRate(rate.buyRate) + ' PLN' : '<span class="no-buy">Brak skupu</span>'}</td>
                <td class="rate-value">${this.formatRate(rate.sellRate)} PLN</td>
            </tr>
        `).join('');

        const variables = {
            timestamp: timestamp,
            currency: historicalData.currency,
            currencyCode: historicalData.code,
            selectedDate: new Date(selectedDate).toLocaleDateString('pl-PL'),
            rates: ratesHtml
        };

        return this.replaceTemplateVariables(template, variables);
    }
}

export default PrintTemplateGenerator;
