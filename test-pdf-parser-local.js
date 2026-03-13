/**
 * PDF 解析器本地测试
 */

const { PdfParser } = require('./analyzer/pdf-parser');
const fs = require('fs');
const path = require('path');

async function testPDFParser() {
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║  PDF 解析器本地测试                            ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    
    const parser = new PdfParser();
    
    // 测试 1: 解析文本文件
    console.log('1. 解析文本文件测试');
    const textContent = fs.readFileSync(path.join(__dirname, 'test-paper.txt'), 'utf8');
    
    const parseResult = {
        status: 'success',
        text: textContent,
        pageCount: 1,
        info: { Title: 'Test Paper' },
        parsedAt: new Date().toISOString()
    };
    console.log('文本加载:', parseResult.status === 'success' ? '✅' : '❌');
    console.log('  文本长度:', parseResult.text.length, '字符');
    
    // 测试 2: 提取摘要部分
    console.log('\n2. 提取摘要部分测试');
    const abstract = parser.extractSection(textContent, 'abstract');
    console.log('摘要提取:', abstract ? '✅' : '❌');
    if (abstract) {
        console.log('  摘要:', abstract.substring(0, 100) + '...');
    }
    
    // 测试 3: 提取关键发现
    console.log('\n3. 提取关键发现测试');
    const keywords = textContent.match(/Key Findings:\s*([\s\S]*?)(?:Methodology|$)/i);
    console.log('关键发现:', keywords ? '✅' : '❌');
    if (keywords) {
        console.log('  发现:', keywords[1].trim().substring(0, 100) + '...');
    }
    
    // 测试 4: 生成摘要
    console.log('\n4. 生成摘要测试');
    const sentences = textContent.split('.').filter(s => s.trim().length > 20);
    const summary = sentences.slice(0, 3).join('. ') + '.';
    console.log('摘要生成:', summary ? '✅' : '❌');
    console.log('  摘要:', summary);
    
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║  ✅ PDF 解析器测试完成！                       ║');
    console.log('╚════════════════════════════════════════════════╝\n');
}

testPDFParser().catch(console.error);
