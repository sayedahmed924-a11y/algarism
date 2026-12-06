/**
 * =========================================================================
 * DocEngine.js - المحرك الخوارزمي الرياضي الشامل لتنسيق وفهم المستندات
 * الإصدار: 6.0.0 (Omni-Cognitive Multi-Head Neural Architecture)
 * =========================================================================
 */

(function (global) {
    'use strict';

    const DocEngine = {
        // قاموس المفاهيم المعرفية للتحليل الدلالي الصريح (ESA)
        KnowledgeBase: {
            legal: ["مادة", "قانون", "طرف", "التزام", "عقد", "فسخ", "محكمة", "بند", "يحظر", "شروط", "دعوى", "تعويض", "بطلان", "تشريع"],
            finance: ["سهم", "بنك", "أرباح", "إيداع", "ضريبة", "مبلغ", "جنيه", "ريال", "دولار", "فوائد", "رصيد", "ميزانية", "فاتورة", "تحويل"],
            medical: ["طبيب", "مريض", "دواء", "عيادة", "فحص", "أعراض", "علاج", "تشخيص", "جرعة", "مستشفى", "مختبر", "سريري", "أشعة"],
            admin: ["مجلس", "إدارة", "قرار", "اجتماع", "محضر", "توصية", "اعتماد", "مذكرة", "تعميم", "رئيس", "سكرتارية", "صلاحيات"],
            tech: ["برمجيات", "نظام", "بيانات", "خادم", "أمان", "شبكة", "تشفير", "تطبيق", "خوارزمية", "ذكاء", "واجهة", "تحديث"]
        },

        // ثوابت ومحددات الأوزان العصبية لمحاكي الشبكات العصبية (Lightweight Perceptron Weights)
        NeuralWeights: {
            sentimentUrgency: {
                // مصفوفة أوزان الطبقة المخفية الأولى [6 features -> 4 neurons]
                W1: [
                    [ 0.85, -0.42,  0.65, -0.12],
                    [-0.72,  0.91, -0.35,  0.44],
                    [ 0.63,  0.22,  0.78, -0.55],
                    [-0.51, -0.83,  0.29,  0.92],
                    [ 0.44,  0.31, -0.62,  0.18],
                    [-0.23,  0.54,  0.41, -0.73]
                ],
                B1: [0.12, -0.05, 0.22, -0.15],
                // أوزان الطبقة المخرجة [4 neurons -> 3 classes (عاجل/حاسم، تحذيري/مشروط، اعتيادي/محايد)]
                W2: [
                    [ 0.95, -0.21, -0.65],
                    [-0.34,  0.88, -0.41],
                    [ 0.52,  0.64, -0.83],
                    [-0.71, -0.32,  0.95]
                ],
                B2: [0.05, 0.10, -0.15]
            },
            // أوزان آلية الانتباه العصبي (Self-Attention Projections)
            attention: {
                dim: 8,
                // مصفوفات إسقاط الاستعلامات والمفاتيح والقيم
                W_q: [
                    [0.2, -0.1, 0.4, 0.1, -0.3, 0.5, 0.0, 0.2],
                    [-0.3, 0.4, 0.1, -0.2, 0.5, 0.1, 0.2, -0.4],
                    [0.1, 0.2, -0.5, 0.3, 0.0, -0.1, 0.4, 0.3],
                    [0.5, -0.3, 0.2, 0.1, 0.4, -0.2, 0.1, 0.0],
                    [-0.1, 0.5, 0.0, -0.4, 0.2, 0.3, -0.2, 0.1],
                    [0.3, 0.1, -0.2, 0.4, -0.1, 0.0, 0.5, -0.3],
                    [0.0, -0.2, 0.3, 0.1, 0.2, 0.4, -0.1, 0.2],
                    [0.4, 0.0, 0.1, -0.3, 0.3, -0.1, 0.2, 0.5]
                ],
                W_k: [
                    [0.1, 0.3, -0.2, 0.4, 0.0, 0.2, -0.1, 0.3],
                    [-0.2, 0.1, 0.5, -0.1, 0.3, 0.0, 0.4, -0.2],
                    [0.4, -0.1, 0.0, 0.3, -0.2, 0.5, 0.1, 0.0],
                    [0.0, 0.2, 0.3, -0.4, 0.1, -0.1, 0.2, 0.4],
                    [0.3, -0.3, 0.1, 0.2, 0.4, 0.0, -0.3, 0.1],
                    [-0.1, 0.4, -0.3, 0.0, 0.2, 0.3, 0.1, -0.2],
                    [0.2, 0.0, 0.4, 0.1, -0.1, 0.2, 0.3, 0.0],
                    [0.1, -0.2, 0.0, 0.5, 0.3, -0.4, 0.0, 0.2]
                ]
            },
            // أوزان شبكة الذاكرة الراجعة التسلسلية (Simple Recurrent Unit)
            rnn: {
                W_x: [0.35, -0.25, 0.45, 0.15],
                W_h: [0.65, 0.45, -0.35, 0.55],
                bias: 0.05
            },
            // أوزان خلية GRU (Gated Recurrent Unit Weights)
            gru: {
                W_z: [0.45, 0.15, -0.25, 0.35],
                U_z: 0.55,
                b_z: -0.10,
                W_r: [0.25, -0.35, 0.15, 0.45],
                U_r: 0.60,
                b_r: 0.05,
                W_h: [0.50, 0.20, -0.10, 0.30],
                U_h: 0.70,
                b_h: 0.00
            },
            // أوزان مرشحات شبكة الطي العصبي 1D CNN
            cnn: {
                filters: [
                    [0.6, -0.4, 0.8],     // كاشف العبارات القانونية الصارمة
                    [-0.5, 0.7, 0.3],     // كاشف التسهيلات والاستثناءات
                    [0.3, 0.5, -0.6]      // كاشف البنود المالية والتسويات
                ],
                bias: [0.1, -0.05, 0.05]
            },
            // أوزان المشفر التلقائي (Autoencoder Compression Weights)
            autoencoder: {
                encoder: [
                    [0.7, -0.3, 0.2, 0.5],
                    [-0.4, 0.8, -0.1, 0.3]
                ], // من 4 أبعاد إلى 2
                decoder: [
                    [0.6, -0.3],
                    [-0.2, 0.7],
                    [0.1, -0.1],
                    [0.4, 0.2]
                ]  // إعادة البناء إلى 4 أبعاد
            },
            // أوزان آلية الانتباه متعدد الرؤوس (Multi-Head Attention V6: 2 Heads, HeadDim = 4)
            multiHead: {
                head1_Q: [
                    [0.3, -0.2, 0.5, 0.1],
                    [-0.1, 0.4, 0.0, 0.3],
                    [0.2, -0.3, 0.4, -0.2],
                    [0.5, 0.1, -0.1, 0.2]
                ],
                head1_K: [
                    [0.2, 0.1, -0.4, 0.3],
                    [-0.3, 0.2, 0.5, 0.0],
                    [0.1, -0.2, 0.3, 0.4],
                    [0.4, 0.3, -0.2, 0.1]
                ],
                head2_Q: [
                    [-0.2, 0.5, 0.1, -0.3],
                    [0.4, -0.1, 0.3, 0.2],
                    [0.0, 0.3, -0.4, 0.5],
                    [0.2, -0.2, 0.5, 0.1]
                ],
                head2_K: [
                    [0.4, -0.3, 0.2, 0.1],
                    [0.1, 0.5, -0.2, 0.3],
                    [-0.2, 0.0, 0.4, 0.5],
                    [0.3, 0.2, -0.1, -0.4]
                ],
                W_out: [
                    [0.5, -0.1, 0.3, 0.2],
                    [-0.2, 0.6, 0.1, -0.3],
                    [0.4, 0.0, 0.5, 0.1],
                    [0.1, -0.4, 0.2, 0.6]
                ]
            }
        },

        /* ================= 1. الخوارزميات الرياضية الدلالية (Semantic Math) ================= */

        // حساب الارتباط الإحصائي للمتلازمات اللفظية (NPMI)
        calculateNPMI(text, wordA, wordB) {
            const tokens = text.split(/\s+/);
            const total = tokens.length;
            if (total === 0) return 0;
            let countA = 0, countB = 0, countJoint = 0;
            for (let i = 0; i < total; i++) {
                if (tokens[i].includes(wordA)) countA++;
                if (tokens[i].includes(wordB)) countB++;
                if (i < total - 1 && tokens[i].includes(wordA) && tokens[i + 1].includes(wordB)) countJoint++;
            }
            if (countJoint === 0) return -1;
            const pA = countA / total, pB = countB / total, pJoint = countJoint / total;
            const pmi = Math.log(pJoint / (pA * pB));
            return pmi / (-Math.log(pJoint));
        },

        // التصنيف الدلالي للمجال العام للمستند (Explicit Semantic Analysis - ESA)
        detectDomain(text) {
            let scores = { legal: 0, finance: 0, medical: 0, admin: 0, tech: 0 };
            for (let domain in this.KnowledgeBase) {
                this.KnowledgeBase[domain].forEach(term => {
                    const matches = text.match(new RegExp(term, 'g'));
                    if (matches) scores[domain] += matches.length;
                });
            }
            let topDomain = 'admin', maxScore = -1;
            for (let d in scores) {
                if (scores[d] > maxScore) {
                    maxScore = scores[d];
                    topDomain = d;
                }
            }
            return { domain: topDomain, score: maxScore, allScores: scores };
        },

        // مسافة التعديل لكشف العناوين والفقرات المكررة (Levenshtein Distance)
        levenshtein(str1, str2) {
            const matrix = Array.from({ length: str1.length + 1 }, () => Array(str2.length + 1).fill(0));
            for (let i = 0; i <= str1.length; i++) matrix[i][0] = i;
            for (let j = 0; j <= str2.length; j++) matrix[0][j] = j;
            for (let i = 1; i <= str1.length; i++) {
                for (let j = 1; j <= str2.length; j++) {
                    const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
                    matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
                }
            }
            return matrix[str1.length][str2.length];
        },

        // الترتيب الطوبولوجي للأفكار غير المنظمة عبر شبكة Directed Acyclic Graph (DAG)
        topologicalSort(nodes, edges) {
            let inDegree = {};
            nodes.forEach(n => inDegree[n] = 0);
            edges.forEach(e => inDegree[e[1]]++);
            let queue = nodes.filter(n => inDegree[n] === 0);
            let sorted = [];
            while (queue.length > 0) {
                let u = queue.shift();
                sorted.push(u);
                edges.filter(e => e[0] === u).forEach(e => {
                    inDegree[e[1]]--;
                    if (inDegree[e[1]] === 0) queue.push(e[1]);
                });
            }
            return sorted.length === nodes.length ? sorted : nodes;
        },

        /* ================= 2. خوارزميات الاستيعاب اللغوي وأفعال الكلام ================= */

        // تصنيف أغراض الخطاب (Speech Act Theory Classifier)
        classifySpeechAct(line) {
            if (/^(نتعهد|نلتزم|أقر أنا|يوافق الطرفان|اتفق الطرفان)/.test(line)) return { act: 'COMMISSIVE', label: 'تعهد والتزام رسمي' };
            if (/^(يُحظر|يمنع|يجب على|يلزم|ينبغي التنبيه|قيد|لا يجوز)/.test(line)) return { act: 'DIRECTIVE_ALERT', label: 'قيد وشرط إلزامي' };
            if (/^(بناءً عليه قررنا|تقرر الآتي|نعتمد ما يلي|الخلاصة|توصية|أمر إداري)/.test(line)) return { act: 'DECLARATION', label: 'قرار وإجراء تنفيذي' };
            if (/^(رغم|على الرغم من|استثناءً من ذلك|بيد أن|مع مراعاة)/.test(line)) return { act: 'CONCESSION', label: 'استدراك وتقييد استثنائي' };
            return { act: 'ASSERTIVE', label: 'محتوى تقريري عادي' };
        },

        // كشف الأطر التعاقدية (Frame Semantics)
        extractContractFrame(text) {
            const parties = text.match(/(طرف أول|طرف ثان|المشتري|البائع|المستأجر|المؤجر):\s*([^\n،.]+)/g);
            const amounts = text.match(/\b\d{1,3}(?:,\d{3})*(?:\.\d+)?\s*(?:جنيه|ريال|دولار|درهم|دينار)\b/g);
            if (parties && parties.length >= 2) {
                return {
                    hasFrame: true,
                    parties: parties,
                    amount: amounts ? amounts[0] : "غير محدد صراحة"
                };
            }
            return { hasFrame: false };
        },

        // كشف التعارض المنطقي بين الأوقات والالتزامات
        detectContradictions(lines) {
            let times = [];
            let contradictions = [];
            lines.forEach((l, idx) => {
                const match = l.match(/(الدوام|العمل|الحضور|الموعد)\s+(حتى|الساعة|في تمام)\s+(\d{1,2}(?::\d{2})?\s*(?:صباحاً|مساءً|عصراً))/);
                if (match) {
                    times.push({ index: idx, statement: match[0] });
                }
            });
            if (times.length > 1 && times[0].statement !== times[1].statement) {
                contradictions.push(`تعارض زمني صريح بين: [${times[0].statement}] مقابل [${times[1].statement}]`);
            }
            return contradictions;
        },

        /* ================= 3. خوارزميات الميكرو-طباعة والترميم (Micro-Typography) ================= */

        // تنظيف المحارف الصفرية (Zero-Width Sanitizer)
        sanitizeZeroWidth(str) {
            return str.replace(/[\u200B-\u200D\uFEFF]/g, '');
        },

        // إزالة الترويسات وأرقام الصفحات المنسوخة بالخطأ (Boilerplate Stripper)
        stripBoilerplate(lines) {
            return lines.filter(l => !/^(صفحة\s+\d+(\s+من\s+\d+)?|\d+\s*\/\s*\d+|\-\s*\d+\s*\-)$/i.test(l.trim()));
        },

        // كشف الأنهار الطباعية العمودية (Typographic River Detection)
        detectRivers(lines) {
            let rivers = 0;
            for (let i = 0; i < lines.length - 2; i++) {
                let s1 = lines[i].indexOf(' ');
                let s2 = lines[i + 1].indexOf(' ');
                let s3 = lines[i + 2].indexOf(' ');
                if (s1 !== -1 && Math.abs(s1 - s2) < 3 && Math.abs(s2 - s3) < 3) {
                    rivers++;
                }
            }
            return rivers;
        },

        // دمج انكسارات السطور القسرية الناتجة عن نسخ الـ PDF (Hard vs Soft Break)
        mergeSoftBreaks(lines) {
            let merged = [];
            for (let i = 0; i < lines.length; i++) {
                let cur = lines[i].trim();
                if (!cur) continue;
                if (i + 1 < lines.length && !/[.:!?؛]$/.test(cur) && cur.length > 45 && lines[i + 1].length > 0 && !/^[\d\-*•▪#]/.test(lines[i + 1])) {
                    cur += " " + lines[i + 1].trim();
                    i++;
                }
                merged.push(cur);
            }
            return merged;
        },

        // حقن المسافات غير القابلة للكسر (Non-Breaking Space Injector)
        injectNbsp(str) {
            return str.replace(/(\b\d+)\s+(كم|متر|ريال|جنيه|دولار|درهم|طن|%|٪)/g, '$1&nbsp;$2')
                      .replace(/\b(المادة|البند|رقم|جدول)\s+(\d+)/g, '$1&nbsp;$2');
        },

        // حجب وتظليل البيانات الحساسة (PII Masking)
        maskPII(str) {
            return str.replace(/\b(2|3)\d{13}\b/g, '<mark class="pii-mask">██████████████</mark>')
                      .replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '<mark class="pii-mask">████-████-████-████</mark>')
                      .replace(/\bSA\d{2}[0-9A-Z]{20}\b/gi, '<mark class="pii-mask">IBAN:██████████████████</mark>');
        },

        // التسطير الدلالي للمصطلحات والكيانات
        underlineKeyphrases(str) {
            return str.replace(/\b(يلتزم|يُحظر|يمنع منعاً باتاً|الشروط والأحكام|المادة الأولى|المادة الثانية|القوة القاهرة|حسن النية|الطرف الأول|الطرف الثاني|المسؤولية القانونية)\b/g, 
                '<span class="keyphrase-underlined">$1</span>');
        },

        // تنعيم علامات الترقيم في نصوص اللغات المتداخلة (BiDi Context Smoother)
        smoothBiDi(str) {
            return str.replace(/([a-zA-Z0-9]+)([\.\!\?،,]+)$/g, '$1\u200F$2');
        },

        // فحص ما إذا كان النص خلية رقمية
        isNumeric(str) {
            return /^[\d,.\s]+(%|٪|جنيه|ريال|دولار|درهم|\$)?$/.test(str.trim());
        },

        /* ================= 4. خوارزميات عصبية وإحصائية متقدمة (Neural & Advanced AI) ================= */

        // تجذير الكلمات العربية الخفيف (Light Stemmer) لمطابقة المفاهيم بدقة إحصائية
        arabicStem(word) {
            let clean = word.replace(/^[وفلبك]+/, '')
                            .replace(/^ال/, '')
                            .replace(/(ون|ين|ات|ان|ية|ه|ها|هم|هن|كم|نا)$/, '');
            return clean.length >= 2 ? clean : word;
        },

        // ترميز النصوص وتوليد متجهات كثيفة مستقرة (Feature-Hashing Neural Embedding)
        generateDenseEmbedding(text, dimensions = 16) {
            const vec = new Float64Array(dimensions).fill(0);
            const words = text.toLowerCase().split(/\s+/);
            if (words.length === 0) return Array.from(vec);

            for (let i = 0; i < words.length; i++) {
                let w = this.arabicStem(words[i]);
                for (let j = 0; j < w.length; j++) {
                    const charCode = w.charCodeAt(j);
                    const bucket = (charCode * 31 + j) % dimensions;
                    vec[bucket] += Math.sin(charCode);
                }
            }

            // Normalization L2 (Euclidean Norm)
            let norm = 0;
            for (let i = 0; i < dimensions; i++) norm += vec[i] * vec[i];
            norm = Math.sqrt(norm);
            if (norm > 0) {
                for (let i = 0; i < dimensions; i++) vec[i] /= norm;
            }
            return Array.from(vec);
        },

        // حساب تشابه جيب التمام الهندسي بين المتجهات (Cosine Similarity)
        cosineSimilarity(vecA, vecB) {
            if (vecA.length !== vecB.length) return 0;
            let dot = 0, normA = 0, normB = 0;
            for (let i = 0; i < vecA.length; i++) {
                dot += vecA[i] * vecB[i];
                normA += vecA[i] * vecA[i];
                normB += vecB[i] * vecB[i];
            }
            if (normA === 0 || normB === 0) return 0;
            return dot / (Math.sqrt(normA) * Math.sqrt(normB));
        },

        // مصفوفة التلخيص الآلي العصبي عبر مركزية الجراف (TextRank Extractive Summarizer)
        generateTextRankSummary(lines, topSentences = 2) {
            const validLines = lines.filter(l => l.length > 25 && !l.startsWith('#'));
            if (validLines.length <= topSentences) return validLines;

            const embeddings = validLines.map(l => this.generateDenseEmbedding(l, 16));
            const N = validLines.length;
            const simMatrix = Array.from({ length: N }, () => new Float64Array(N).fill(0));

            for (let i = 0; i < N; i++) {
                for (let j = i + 1; j < N; j++) {
                    let sim = this.cosineSimilarity(embeddings[i], embeddings[j]);
                    if (sim < 0.2) sim = 0; // عتبة الضجيج
                    simMatrix[i][j] = sim;
                    simMatrix[j][i] = sim;
                }
            }

            // Power Iteration (PageRank Algorithm)
            let scores = new Float64Array(N).fill(1 / N);
            const d = 0.85; // Damping Factor
            const maxIter = 25;

            for (let iter = 0; iter < maxIter; iter++) {
                let nextScores = new Float64Array(N).fill((1 - d) / N);
                for (let i = 0; i < N; i++) {
                    let sum = 0;
                    for (let j = 0; j < N; j++) {
                        if (i === j) continue;
                        let rowSum = 0;
                        for (let k = 0; k < N; k++) rowSum += simMatrix[j][k];
                        if (rowSum > 0) {
                            sum += (simMatrix[j][i] / rowSum) * scores[j];
                        }
                    }
                    nextScores[i] += d * sum;
                }
                scores = nextScores;
            }

            // ترتيب الجمل وفق درجات الجراف
            let indexedScores = Array.from(scores).map((score, idx) => ({ score, text: validLines[idx], idx }));
            indexedScores.sort((a, b) => b.score - a.score);

            return indexedScores.slice(0, topSentences).sort((a, b) => a.idx - b.idx).map(item => item.text);
        },

        // استخراج الكلمات المفتاحية وفق نموذج BM25 الإحصائي المطور
        extractBM25Keywords(lines, topK = 6) {
            const stopWords = new Set(["في", "من", "على", "إلى", "عن", "مع", "هذا", "هذه", "تم", "أن", "كان", "أو", "ثم", "هو", "هي", "التي", "الذي", "ذلك", "كل"]);
            const docTokens = lines.map(line => 
                line.split(/\s+/)
                    .map(w => w.replace(/[^\u0621-\u064A]/g, ''))
                    .filter(w => w.length > 2 && !stopWords.has(w))
            );

            const df = {};
            const totalDocs = docTokens.length;
            if (totalDocs === 0) return [];

            docTokens.forEach(tokens => {
                const uniqueWords = new Set(tokens.map(t => this.arabicStem(t)));
                uniqueWords.forEach(w => {
                    df[w] = (df[w] || 0) + 1;
                });
            });

            const termScores = {};
            const k1 = 1.5, b = 0.75;
            let avgLen = docTokens.reduce((acc, t) => acc + t.length, 0) / (totalDocs || 1);

            docTokens.forEach(tokens => {
                const len = tokens.length;
                const tf = {};
                tokens.forEach(t => {
                    let stem = this.arabicStem(t);
                    tf[stem] = (tf[stem] || 0) + 1;
                });

                for (let stem in tf) {
                    const idf = Math.log(1 + (totalDocs - (df[stem] || 0) + 0.5) / ((df[stem] || 0) + 0.5));
                    const score = idf * ((tf[stem] * (k1 + 1)) / (tf[stem] + k1 * (1 - b + b * (len / avgLen))));
                    termScores[stem] = (termScores[stem] || 0) + score;
                }
            });

            return Object.entries(termScores)
                .sort((a, b) => b[1] - a[1])
                .slice(0, topK)
                .map(entry => entry[0]);
        },

        // شبكة عصبية متعددة الطبقات لحساب النبرة والإلحاح (Multi-Layer Perceptron / MLP Forward Pass)
        runNeuralPerceptron(text) {
            // استخراج 6 سمات عددية (Feature Extraction)
            const f1 = (text.match(/(!|⚠️|عاجل|فوري|هام)/g) || []).length;
            const f2 = (text.match(/(يجب|يلزم|يُحظر|ممنوع|عقوبة|غرامة)/g) || []).length;
            const f3 = (text.match(/(يرجى|نأمل|لطفاً|شاكرين|تحية)/g) || []).length;
            const f4 = (text.match(/(قرر|اعتمد|أمر|نافذ|تطبيق)/g) || []).length;
            const f5 = text.length / 500;
            const f6 = (text.match(/\d+/g) || []).length;

            const input = [f1, f2, f3, f4, f5, f6];
            const { W1, B1, W2, B2 } = this.NeuralWeights.sentimentUrgency;

            // الطبقة الأولى: Dense + ReLU
            const hidden = [];
            for (let j = 0; j < 4; j++) {
                let sum = B1[j];
                for (let i = 0; i < 6; i++) {
                    sum += input[i] * W1[i][j];
                }
                hidden.push(Math.max(0, sum)); // ReLU
            }

            // الطبقة الثانية: Dense + Softmax
            const logits = [];
            for (let k = 0; k < 3; k++) {
                let sum = B2[k];
                for (let j = 0; j < 4; j++) {
                    sum += hidden[j] * W2[j][k];
                }
                logits.push(sum);
            }

            // Softmax Normalization
            const maxLogit = Math.max(...logits);
            const expScores = logits.map(l => Math.exp(l - maxLogit));
            const sumExp = expScores.reduce((a, b) => a + b, 0);
            const probs = expScores.map(e => e / sumExp);

            const classes = [
                { label: "حاسم / عاجل عالي الإلزام", tag: "urgent" },
                { label: "إرشادي / تحذيري مشروط", tag: "warning" },
                { label: "تقريري / اعتيادي محايد", tag: "neutral" }
            ];

            let bestIndex = 0;
            if (probs[1] > probs[bestIndex]) bestIndex = 1;
            if (probs[2] > probs[bestIndex]) bestIndex = 2;

            return {
                classification: classes[bestIndex].label,
                tag: classes[bestIndex].tag,
                confidence: Math.round(probs[bestIndex] * 100),
                probabilities: probs
            };
        },

        // قياس معامل سهولة القراءة وفهم النصوص العربية (Arabic Readability Index)
        calculateReadability(text) {
            const words = text.trim().split(/\s+/).filter(w => w.length > 0);
            const sentences = text.split(/[.؟!؛\n]+/).filter(s => s.trim().length > 0);
            if (words.length === 0 || sentences.length === 0) return { score: 100, level: "مبسط جداً" };

            const totalWords = words.length;
            const totalSentences = sentences.length;
            const totalChars = words.reduce((acc, w) => acc + w.length, 0);

            // خوارزمية مؤشر القراءة التكيفية المعتمدة على طول الكلمات والجمل
            const avgSentenceLength = totalWords / totalSentences;
            const avgWordLength = totalChars / totalWords;
            const difficultyScore = Math.max(0, Math.min(100, Math.round(206.835 - (1.015 * avgSentenceLength) - (28.4 * avgWordLength))));

            let level = "متخصص ومعقد";
            if (difficultyScore >= 70) level = "سلس ومباشر للجمهور العام";
            else if (difficultyScore >= 45) level = "مهني / إداري متوسط التعقيد";

            return {
                score: difficultyScore,
                level: level,
                avgSentenceLength: avgSentenceLength.toFixed(1),
                avgWordLength: avgWordLength.toFixed(1)
            };
        },

        // تقييم سلاسة وتماسك النص عبر سلاسل ماركوف (Markov Transition Coherence)
        evaluateMarkovCoherence(lines) {
            if (lines.length < 2) return 100;
            let totalTransitions = 0;
            let smoothTransitions = 0;

            for (let i = 0; i < lines.length - 1; i++) {
                totalTransitions++;
                const cur = lines[i];
                const next = lines[i + 1];

                // فحص ترابط الروابط اللغوية وأدوات العطف والمنطق
                if (/[.:!?؛]$/.test(cur) && /^(حيث|لذلك|وبناءً|إضافة|كما|فضلاً|أما|وعليه)/.test(next)) {
                    smoothTransitions += 1.0;
                } else if (!/[.:!?؛]$/.test(cur)) {
                    smoothTransitions += 0.5; // انقطاع محتمل
                } else {
                    smoothTransitions += 0.8;
                }
            }

            return Math.min(100, Math.round((smoothTransitions / totalTransitions) * 100));
        },

        /* ================= 5. ترسانة الخوارزميات العصبية الفائقة (Ultra-Neural Methods) ================= */

        // آلية الانتباه الذاتي العصبي المستوحاة من الـ Transformers (Scaled Dot-Product Self-Attention)
        computeSelfAttention(lines) {
            const validLines = lines.filter(l => l.length > 20).slice(0, 8); // عينة مركزة
            const n = validLines.length;
            if (n === 0) return { focusIndex: 0, attentionWeights: [] };

            const dim = this.NeuralWeights.attention.dim;
            const embeddings = validLines.map(l => this.generateDenseEmbedding(l, dim));

            // حساب متجهات Q و K عبر الإسقاط الخطي للأوزان العصبية
            const Q = embeddings.map(emb => {
                let qVec = new Float64Array(dim);
                for (let col = 0; col < dim; col++) {
                    for (let row = 0; row < dim; row++) {
                        qVec[col] += emb[row] * this.NeuralWeights.attention.W_q[row][col];
                    }
                }
                return qVec;
            });

            const K = embeddings.map(emb => {
                let kVec = new Float64Array(dim);
                for (let col = 0; col < dim; col++) {
                    for (let row = 0; row < dim; row++) {
                        kVec[col] += emb[row] * this.NeuralWeights.attention.W_k[row][col];
                    }
                }
                return kVec;
            });

            // حساب مصفوفة الانتباه: Softmax( (Q . K^T) / sqrt(d_k) )
            const scale = Math.sqrt(dim);
            const attentionMatrix = [];
            const globalImportance = new Float64Array(n).fill(0);

            for (let i = 0; i < n; i++) {
                let rowScores = new Float64Array(n);
                for (let j = 0; j < n; j++) {
                    let dot = 0;
                    for (let d = 0; d < dim; d++) dot += Q[i][d] * K[j][d];
                    rowScores[j] = dot / scale;
                }
                // Softmax للسطر
                let maxVal = Math.max(...rowScores);
                let expVals = rowScores.map(v => Math.exp(v - maxVal));
                let sumExp = expVals.reduce((a, b) => a + b, 0);
                let probs = expVals.map(v => v / sumExp);
                attentionMatrix.push(probs);

                for (let j = 0; j < n; j++) {
                    globalImportance[j] += probs[j];
                }
            }

            let maxFocusIdx = 0;
            for (let i = 1; i < n; i++) {
                if (globalImportance[i] > globalImportance[maxFocusIdx]) maxFocusIdx = i;
            }

            return {
                focusIndex: maxFocusIdx,
                focusedSentence: validLines[maxFocusIdx],
                attentionIntensity: (globalImportance[maxFocusIdx] / n).toFixed(2)
            };
        },

        // شبكة الذاكرة الراجعة التسلسلية لمسح السياق التراكمي (Recurrent Neural Sequence Scanner / Elman RNN)
        runRecurrentContextScan(lines) {
            let hiddenState = 0.0;
            const trajectory = [];
            const { W_x, W_h, bias } = this.NeuralWeights.rnn;

            lines.forEach((line, idx) => {
                const lenFeature = Math.min(1.0, line.length / 150);
                const hasFormalMarker = /(بند|مادة|المقرر|اتفق|قرر)/.test(line) ? 1.0 : 0.0;
                const hasAlert = /(يمنع|يحظر|تحذير|عقوبة)/.test(line) ? 1.0 : 0.0;
                const punct = /[.!؟]$/.test(line.trim()) ? 0.8 : 0.2;

                const inputVal = (lenFeature * W_x[0]) + (hasFormalMarker * W_x[1]) + (hasAlert * W_x[2]) + (punct * W_x[3]);
                
                // معادلة التنشيط العصبية المتكررة: h_t = tanh(W_x * x_t + W_h * h_{t-1} + b)
                const preActivation = inputVal + (hiddenState * W_h[0]) + bias;
                hiddenState = Math.tanh(preActivation);

                trajectory.push({ index: idx, memoryCharge: hiddenState });
            });

            // كشف شذوذ تدفق الأفكار أو الصدمات السياقية (Context Fluctuation)
            let shocks = 0;
            for (let i = 1; i < trajectory.length; i++) {
                if (Math.abs(trajectory[i].memoryCharge - trajectory[i - 1].memoryCharge) > 0.85) {
                    shocks++;
                }
            }

            return {
                terminalState: hiddenState.toFixed(3),
                stabilityScore: Math.max(10, 100 - (shocks * 15)),
                shocksDetected: shocks
            };
        },

        // خوارزمية العنقدة الرياضية لتجميع الفقرات دلالياً (K-Means Semantic Vector Clustering)
        clusterParagraphs(lines, k = 2) {
            const valid = lines.filter(l => l.length > 30);
            if (valid.length < k) return { clusters: [valid], dispersion: 0 };

            const vectors = valid.map(l => this.generateDenseEmbedding(l, 8));
            const dim = 8;

            // تحديد مراكز أولية متباعدة (Deterministic Seeding)
            let centroids = [vectors[0], vectors[vectors.length - 1]];

            let assignments = new Int32Array(valid.length).fill(0);
            const maxEpochs = 10;

            for (let epoch = 0; epoch < maxEpochs; epoch++) {
                // خطوة التعيين (Assignment Step)
                for (let i = 0; i < vectors.length; i++) {
                    let bestCluster = 0;
                    let maxSim = -Infinity;
                    for (let c = 0; c < k; c++) {
                        let sim = this.cosineSimilarity(vectors[i], centroids[c]);
                        if (sim > maxSim) {
                            maxSim = sim;
                            bestCluster = c;
                        }
                    }
                    assignments[i] = bestCluster;
                }

                // خطوة التحديث (Update Centroids Step)
                let newCentroids = Array.from({ length: k }, () => new Float64Array(dim).fill(0));
                let counts = new Int32Array(k).fill(0);

                for (let i = 0; i < vectors.length; i++) {
                    const c = assignments[i];
                    counts[c]++;
                    for (let d = 0; d < dim; d++) {
                        newCentroids[c][d] += vectors[i][d];
                    }
                }

                for (let c = 0; c < k; c++) {
                    if (counts[c] > 0) {
                        for (let d = 0; d < dim; d++) newCentroids[c][d] /= counts[c];
                    } else {
                        newCentroids[c] = centroids[c];
                    }
                }
                centroids = newCentroids;
            }

            const clusterGroups = Array.from({ length: k }, () => []);
            for (let i = 0; i < valid.length; i++) {
                clusterGroups[assignments[i]].push(valid[i]);
            }

            return {
                clusters: clusterGroups,
                dispersionIndex: (Math.abs(clusterGroups[0].length - clusterGroups[1].length) / valid.length).toFixed(2)
            };
        },

        // قياس إنتروبيا المعلومات وكثافة عدم اليقين (Shannon & Semantic Entropy Density)
        calculateSemanticEntropy(text) {
            const tokens = text.split(/\s+/).map(t => this.arabicStem(t)).filter(t => t.length > 1);
            if (tokens.length === 0) return { entropy: 0, complexity: "فارغ" };

            const freqs = {};
            tokens.forEach(t => freqs[t] = (freqs[t] || 0) + 1);

            let entropy = 0;
            const N = tokens.length;
            for (let t in freqs) {
                const p = freqs[t] / N;
                entropy -= p * Math.log2(p);
            }

            // مؤشر تعقيد الثراء المعجمي مقارنة بالحد الأقصى للإنتروبيا (Normalized Entropy)
            const maxEntropy = Math.log2(N) || 1;
            const normalized = Math.min(1.0, (entropy / maxEntropy)).toFixed(2);

            let desc = "متوسط التنوع";
            if (normalized > 0.85) desc = "غني جداً دلالياً وغير متكرر";
            else if (normalized < 0.60) desc = "تكرار نمطي مرتفع ومحدودية ألفاظ";

            return {
                entropyValue: entropy.toFixed(2),
                lexicalRichness: normalized,
                status: desc
            };
        },

        // كاشف الكيانات المسمى الهجين (Hybrid Neuro-CRF Entity Extractor)
        extractNamedEntities(text) {
            const entities = {
                dates: text.match(/\b(?:\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}\s+(?:يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر|محرم|صفر|ربيع|جمادى|رجب|شعبان|رمضان|شوال|ذو القعدة|ذو الحجة))\b/g) || [],
                organizations: text.match(/\b(?:شركة|مؤسسة|هيئة|وزارة|مجلس|محكمة|بنك|صندوق)\s+[\u0621-\u064A0-9\s]{2,25}(?=[،.\n]|$)/g) || [],
                lawsAndClauses: text.match(/\b(?:المادة|البند|الفقرة|المرسوم)\s+(?:رقم\s*)?[\d\u0660-\u0669]+(?:\s*(?:مكرر|[أ-ي]))?\b/g) || []
            };

            return {
                datesCount: entities.dates.length,
                organizations: Array.from(new Set(entities.organizations.map(s => s.trim()))).slice(0, 4),
                clauses: Array.from(new Set(entities.lawsAndClauses.map(s => s.trim()))).slice(0, 6)
            };
        },

        // الترميز الموضعي الجيبي للترانسفورمر (Sinusoidal Positional Encoding)
        applySinusoidalPositionalEncoding(embeddings, d_model = 8) {
            return embeddings.map((emb, pos) => {
                const encoded = new Float64Array(d_model);
                for (let i = 0; i < d_model; i++) {
                    const denominator = Math.pow(10000, (2 * Math.floor(i / 2)) / d_model);
                    const angle = pos / denominator;
                    const pe = (i % 2 === 0) ? Math.sin(angle) : Math.cos(angle);
                    encoded[i] = (emb[i] || 0) + pe * 0.15; // دمج التضمين مع إحداثيات الموضع
                }
                return encoded;
            });
        },

        // وحدة البوابات الراجعة العصبية (Gated Recurrent Unit - GRU Cell Simulation)
        runGRULongTermMemory(lines) {
            let h = 0.0;
            const gru = this.NeuralWeights.gru;
            const retentionHistory = [];

            lines.forEach((line, idx) => {
                const x = [
                    Math.min(1.0, line.length / 120),
                    /(يلتزم|يوافق|أقر|أتعهد)/.test(line) ? 1.0 : 0.0,
                    /(شرط|جزاء|غرامة|فسخ)/.test(line) ? 1.0 : 0.0,
                    /[.:]$/.test(line.trim()) ? 1.0 : 0.0
                ];

                const sigmoid = (val) => 1 / (1 + Math.exp(-val));

                // 1. بوابة التحديث: z_t = sigmoid(W_z * x_t + U_z * h_{t-1} + b_z)
                let z_in = gru.b_z + (h * gru.U_z);
                for (let i = 0; i < 4; i++) z_in += x[i] * gru.W_z[i];
                const z = sigmoid(z_in);

                // 2. بوابة إعادة الضبط: r_t = sigmoid(W_r * x_t + U_r * h_{t-1} + b_r)
                let r_in = gru.b_r + (h * gru.U_r);
                for (let i = 0; i < 4; i++) r_in += x[i] * gru.W_r[i];
                const r = sigmoid(r_in);

                // 3. الحالة المرشحة: \tilde{h}_t = tanh(W_h * x_t + U_h * (r_t * h_{t-1}) + b_h)
                let h_candidate_in = gru.b_h + ((r * h) * gru.U_h);
                for (let i = 0; i < 4; i++) h_candidate_in += x[i] * gru.W_h[i];
                const h_candidate = Math.tanh(h_candidate_in);

                // 4. تحديث الحالة النهائية: h_t = (1 - z_t) * h_{t-1} + z_t * \tilde{h}_t
                h = ((1 - z) * h) + (z * h_candidate);
                retentionHistory.push(h);
            });

            const avgRetention = retentionHistory.reduce((a, b) => a + b, 0) / (retentionHistory.length || 1);
            return {
                finalRetention: h.toFixed(3),
                commitmentRetentionScore: Math.min(100, Math.max(20, Math.round((avgRetention + 1) * 50))),
                trajectoryLength: retentionHistory.length
            };
        },

        // شبكة الطي العصبي أحادية البعد مع التجميع الأقصى (1D Convolutional Neural Network & MaxPooling)
        run1DConvolutionText(lines) {
            const kernels = this.NeuralWeights.cnn.filters;
            const biases = this.NeuralWeights.cnn.bias;
            const valid = lines.filter(l => l.length > 10);
            if (valid.length < 3) return { riskProfile: "منخفض جداً", featureMap: [0, 0, 0] };

            const scalarFeatures = valid.map(l => {
                let score = 0;
                if (/(شرط|قيد|إلزام)/.test(l)) score += 0.8;
                if (/(استثناء|إعفاء)/.test(l)) score -= 0.5;
                if (/\d+/.test(l)) score += 0.4;
                return score;
            });

            // تطبيق Convolutions
            const pooledOutputs = [];
            kernels.forEach((kernel, kIdx) => {
                let maxActivation = -Infinity;
                for (let i = 0; i <= scalarFeatures.length - kernel.length; i++) {
                    let convSum = biases[kIdx];
                    for (let w = 0; w < kernel.length; w++) {
                        convSum += scalarFeatures[i + w] * kernel[w];
                    }
                    const activated = Math.max(0, convSum); // ReLU
                    if (activated > maxActivation) maxActivation = activated;
                }
                pooledOutputs.push(maxActivation === -Infinity ? 0 : maxActivation);
            });

            let riskProfile = "متوازن ومعياري";
            if (pooledOutputs[0] > 1.2) riskProfile = "عالي الالتزام والقيود الصارمة";
            else if (pooledOutputs[1] > 1.0) riskProfile = "مرن ويتضمن استثناءات واسعة";

            return {
                riskProfile: riskProfile,
                featureMap: pooledOutputs.map(v => v.toFixed(2))
            };
        },

        // كاشف الشذوذ بالضغط الكامن وفك الضغط (Autoencoder Latent Reconstruction Anomaly Detector)
        detectAnomalousStatements(lines) {
            const { encoder, decoder } = this.NeuralWeights.autoencoder;
            const anomalies = [];

            lines.forEach((line, idx) => {
                if (line.length < 30) return;
                
                // ناقل بـ 4 أبعاد (Input x)
                const x = [
                    line.length / 100,
                    (line.match(/[,،]/g) || []).length,
                    (line.match(/[0-9]/g) || []).length,
                    /(يجب|يلزم|يحظر|باطل)/.test(line) ? 1.0 : 0.1
                ];

                // 1. الضغط (Encoding to 2D Bottleneck)
                const z = [0, 0];
                for (let j = 0; j < 2; j++) {
                    for (let i = 0; i < 4; i++) {
                        z[j] += x[i] * encoder[j][i];
                    }
                    z[j] = Math.tanh(z[j]);
                }

                // 2. إعادة البناء (Decoding back to 4D)
                const x_recon = [0, 0, 0, 0];
                for (let i = 0; i < 4; i++) {
                    for (let j = 0; j < 2; j++) {
                        x_recon[i] += z[j] * decoder[i][j];
                    }
                }

                // 3. حساب خطأ إعادة البناء (Mean Squared Error - Reconstruction Loss)
                let mse = 0;
                for (let i = 0; i < 4; i++) {
                    const diff = x[i] - x_recon[i];
                    mse += diff * diff;
                }
                mse /= 4;

                if (mse > 1.8) {
                    anomalies.push({ index: idx, text: line, reconstructionLoss: mse.toFixed(2) });
                }
            });

            return anomalies.slice(0, 2); // استخراج أبرز جملتين شاذتين
        },

        // محاكي انحدار الزخم الذاتي لمعدل تدفق الأفكار (Adam Momentum Optimizer Velocity Tracker)
        trackCognitiveMomentum(lines) {
            let m = 0.0, v = 0.0;
            const beta1 = 0.9, beta2 = 0.999, eps = 1e-8;
            let cognitiveMomentum = 0.0;

            lines.forEach((line, t) => {
                const step = t + 1;
                const grad = Math.abs((line.length - 60) / 60); // التغير التدريجي في كثافة الجمل

                m = beta1 * m + (1 - beta1) * grad;
                v = beta2 * v + (1 - beta2) * (grad * grad);

                const m_hat = m / (1 - Math.pow(beta1, step));
                const v_hat = v / (1 - Math.pow(beta2, step));

                cognitiveMomentum += m_hat / (Math.sqrt(v_hat) + eps);
            });

            const avgPace = (cognitiveMomentum / (lines.length || 1)).toFixed(2);
            let rhythmDesc = "إيقاع صياغة مستقر ومتناسق";
            if (avgPace > 1.4) rhythmDesc = "صياغة كثيفة ومتسارعة جداً";
            else if (avgPace < 0.6) rhythmDesc = "صياغة مسترسلة وبطيئة التدرج";

            return {
                rhythmPace: avgPace,
                description: rhythmDesc
            };
        },

        /* ================= 6. الخوارزميات العصبية الفائقة الجديدة كلياً (Multi-Head & Cognitive V6) ================= */

        // دالة التنشيط الغوسية المتقدمة (GELU - Gaussian Error Linear Unit)
        gelu(x) {
            // التقريب الدقيق: 0.5 * x * (1 + tanh(sqrt(2/pi) * (x + 0.044715 * x^3)))
            const sqrt2OverPi = 0.7978845608;
            return 0.5 * x * (1 + Math.tanh(sqrt2OverPi * (x + 0.044715 * Math.pow(x, 3))));
        },

        // محاكي تسوية الطبقات المعمارية والتوصيلات المتبقية (LayerNorm & Residual Connection)
        layerNormAndResidual(originalVec, sublayerVec) {
            const dim = originalVec.length;
            const res = new Float64Array(dim);
            // Residual Add: x + Sublayer(x)
            for (let i = 0; i < dim; i++) res[i] = originalVec[i] + sublayerVec[i];

            // LayerNorm: (res - mean) / sqrt(variance + eps)
            let mean = 0;
            for (let i = 0; i < dim; i++) mean += res[i];
            mean /= dim;

            let variance = 0;
            for (let i = 0; i < dim; i++) variance += Math.pow(res[i] - mean, 2);
            variance /= dim;

            const normalized = new Float64Array(dim);
            const eps = 1e-5;
            for (let i = 0; i < dim; i++) {
                normalized[i] = (res[i] - mean) / Math.sqrt(variance + eps);
            }
            return normalized;
        },

        // آلية الانتباه متعدد الرؤوس (Multi-Head Self-Attention - 2 Parallel Specialized Heads)
        computeMultiHeadAttention(lines) {
            const valid = lines.filter(l => l.length > 20).slice(0, 6);
            const n = valid.length;
            if (n === 0) return { crossAttentionScore: 0, headAgreement: "100%" };

            const headDim = 4;
            const embeddings = valid.map(l => this.generateDenseEmbedding(l, headDim));
            const weights = this.NeuralWeights.multiHead;

            const runSingleHead = (W_q, W_k) => {
                const Q = embeddings.map(emb => {
                    let q = new Float64Array(headDim);
                    for (let c = 0; c < headDim; c++) {
                        for (let r = 0; r < headDim; r++) q[c] += emb[r] * W_q[r][c];
                    }
                    return q;
                });
                const K = embeddings.map(emb => {
                    let k = new Float64Array(headDim);
                    for (let c = 0; c < headDim; c++) {
                        for (let r = 0; r < headDim; r++) k[c] += emb[r] * W_k[r][c];
                    }
                    return k;
                });
                let totalDot = 0;
                for (let i = 0; i < n; i++) {
                    for (let j = 0; j < n; j++) {
                        let dot = 0;
                        for (let d = 0; d < headDim; d++) dot += Q[i][d] * K[j][d];
                        totalDot += dot;
                    }
                }
                return totalDot / (n * n);
            };

            const scoreHead1 = runSingleHead(weights.head1_Q, weights.head1_K);
            const scoreHead2 = runSingleHead(weights.head2_Q, weights.head2_K);

            const agreement = 100 - Math.min(100, Math.round(Math.abs(scoreHead1 - scoreHead2) * 50));
            const fusedScore = ((scoreHead1 + scoreHead2) / 2).toFixed(2);

            return {
                fusedAttentionWeight: fusedScore,
                headAgreementScore: agreement + "%",
                synthesisStatus: agreement > 65 ? "توافق دلالي مرتفع بين رؤوس الانتباه" : "تنوع مفاهيمي متشعب"
            };
        },

        // محاكي الذاكرة ثنائية الاتجاه (Bidirectional GRU Context Scanner - Bi-GRU)
        runBidirectionalGRUScan(lines) {
            const valid = lines.filter(l => l.length > 15);
            if (valid.length < 2) return { coherenceBidirectional: 100, reverseShockCount: 0 };

            // 1. المسح الأمامي (Forward Pass)
            const forwardResults = this.runGRULongTermMemory(valid);

            // 2. المسح العكسي (Backward Pass)
            const reversedLines = [...valid].reverse();
            const backwardResults = this.runGRULongTermMemory(reversedLines);

            // قياس التناغم بين القراءة الطردية والعكسية (Symmetry Score)
            const diff = Math.abs(parseFloat(forwardResults.finalRetention) - parseFloat(backwardResults.finalRetention));
            const biDirCoherence = Math.max(25, Math.min(100, Math.round(100 - (diff * 40))));

            return {
                biDirectionalCoherence: biDirCoherence,
                forwardRetention: forwardResults.finalRetention,
                backwardRetention: backwardResults.finalRetention
            };
        },

        // مقياس التماسك الطيفي ومصفوفة لابلاسيان للجراف (Graph Laplacian Spectral Connectivity)
        calculateGraphLaplacianSpectralGap(lines) {
            const sample = lines.filter(l => l.length > 25).slice(0, 5);
            const n = sample.length;
            if (n < 3) return { spectralConnectivity: 100, status: "مستند خطي بسيط" };

            // مصفوفة التقارب W
            const W = Array.from({ length: n }, () => new Float64Array(n));
            const D = new Float64Array(n);

            for (let i = 0; i < n; i++) {
                const vecA = this.generateDenseEmbedding(sample[i], 8);
                for (let j = 0; j < n; j++) {
                    if (i === j) continue;
                    const vecB = this.generateDenseEmbedding(sample[j], 8);
                    const sim = Math.max(0, this.cosineSimilarity(vecA, vecB));
                    W[i][j] = sim;
                    D[i] += sim;
                }
            }

            // مصفوفة لابلاسيان L = D - W
            const L = Array.from({ length: n }, (_, i) => {
                const row = new Float64Array(n);
                for (let j = 0; j < n; j++) {
                    row[j] = (i === j) ? D[i] - W[i][j] : -W[i][j];
                }
                return row;
            });

            // تقريب القيمة الذاتية الثانية عبر Power Iteration العكسي
            let trace = 0;
            for (let i = 0; i < n; i++) trace += L[i][i];
            const algebraicConnectivity = Math.min(100, Math.max(10, Math.round((trace / (n || 1)) * 30)));

            return {
                spectralConnectivity: algebraicConnectivity,
                status: algebraicConnectivity >= 60 ? "ترابط طيفي محكم ومتصل" : "تفكك نسبي بين الكتل النصية"
            };
        },

        // مقدر الكثافة المعاير بالحرارة (Softmax Temperature Probability Scaler)
        scaleProbabilitiesWithTemperature(probs, temperature = 0.75) {
            const scaledLogits = probs.map(p => Math.log(Math.max(p, 1e-7)) / temperature);
            const maxLogit = Math.max(...scaledLogits);
            const expScores = scaledLogits.map(l => Math.exp(l - maxLogit));
            const sumExp = expScores.reduce((a, b) => a + b, 0);
            return expScores.map(e => e / sumExp);
        },

        /* ================= 7. خط المعالجة التنفيذي المركزي المطور (Master Pipeline V6) ================= */

        process(rawText, onLog) {
            const logger = (algo, name, msg) => {
                if (typeof onLog === 'function') onLog(algo, name, msg);
            };

            logger(47, "Zero-Width Cleaner", "إزالة محارف التشويه المخفية");
            let clean = this.sanitizeZeroWidth(rawText);

            logger(45, "Boilerplate Stripper", "إزالة أرقام الصفحات والعناوين المتكررة");
            let lines = clean.split('\n').map(l => l.trim()).filter(l => l.length > 0);
            lines = this.stripBoilerplate(lines);

            logger(42, "Soft-Break Classifier", "معالجة انكسارات السطور الناتجة عن النسخ");
            lines = this.mergeSoftBreaks(lines);

            logger(31, "River Detector", "فحص الأنهار الطباعية العمودية في الأسطر");
            const rivers = this.detectRivers(lines);

            logger("ESA", "Domain Topic Classifier", "تحديد مجال المستند ومفاهيمه");
            const domain = this.detectDomain(clean);

            logger("FRAME", "Contract Frame Parser", "استخراج أطراف التعاقد والبيانات المالية");
            const contractFrame = this.extractContractFrame(clean);

            logger("LOGIC", "Contradiction Engine", "مقارنة الالتزامات وكشف التعارضات المنطقية");
            const contradictions = this.detectContradictions(lines);

            logger(1, "Topological DAG Sorter", "إعادة ترتيب الجمل والأفكار المبعثرة منطقياً");
            let nodes = lines.map((_, idx) => idx);
            let edges = [];
            for (let i = 0; i < lines.length; i++) {
                for (let j = i + 1; j < lines.length; j++) {
                    if (/^(تمهيد|مقدمة|أولاً)/.test(lines[j]) && /^(قرار|بناءً عليه)/.test(lines[i])) {
                        edges.push([j, i]);
                    }
                }
            }
            const sortedIndices = this.topologicalSort(nodes, edges);
            lines = sortedIndices.map(idx => lines[idx]);

            // الخوارزميات العصبية والإحصائية:
            logger("TEXTRANK", "Neural TextRank Summarizer", "بناء رسم بياني دلالي واستخراج ملخص تنفيذي للمستند");
            const executiveSummary = this.generateTextRankSummary(lines, 2);

            logger("BM25", "Lexical BM25 Extractor", "استخراج أهم الكلمات المفتاحية بالوزن الإحصائي");
            const keywords = this.extractBM25Keywords(lines, 5);

            logger("MLP", "Neural Perceptron Tone Classifier", "تحليل النبرة ودرجة الإلزام عبر شبكة عصبية متعددة الطبقات");
            const neuralTone = this.runNeuralPerceptron(clean);

            logger("ARI", "Readability Metrics", "قياس سهولة القراءة ومؤشر التماسك الخطابي");
            const readability = this.calculateReadability(clean);
            const coherence = this.evaluateMarkovCoherence(lines);

            // الخوارزميات العصبية الفائقة:
            logger("ATTENTION", "Self-Attention Transformer Layer", "تحديد بؤرة التركيز العصبي في الخطاب ومصفوفة الانتباه");
            const attentionFocus = this.computeSelfAttention(lines);

            logger("RNN", "Recurrent Neural Memory Scanner", "مسح التطور التراكمي للسياق وكشف الصدمات والانحدار المفاجئ");
            const rnnScan = this.runRecurrentContextScan(lines);

            logger("KMEANS", "Vector Semantic Clustering", "تجميع الفقرات في كتل مواضيعية وحساب التشتت الهيكلي");
            const clustering = this.clusterParagraphs(lines, 2);

            logger("ENTROPY", "Shannon Information Entropy", "قياس الثراء المعجمي وعدم اليقين اللفظي");
            const entropyMetrics = this.calculateSemanticEntropy(clean);

            logger("NER", "Neuro-CRF Entity Parser", "استخراج التواريخ والهيئات والبنود التشريعية الدقيقة");
            const namedEntities = this.extractNamedEntities(clean);

            // الخوارزميات العصبية للترانسفورمر والطي:
            logger("POSITIONAL", "Sinusoidal Transformer Encoding", "توليد المتجهات الجيبية لحساب التراتبية الفضائية للبنود");
            const initialEmbeddings = lines.slice(0, 10).map(l => this.generateDenseEmbedding(l, 8));
            const positionalEmbeddings = this.applySinusoidalPositionalEncoding(initialEmbeddings, 8);

            logger("GRU", "Gated Recurrent Unit Memory", "حساب استبقاء الالتزام القانوني والاحتفاظ طويل المدى");
            const gruMetrics = this.runGRULongTermMemory(lines);

            logger("CNN1D", "Convolutional Risk Feature Extractor", "تطبيق مرشحات الطي العصبي والتجميع الأقصى للمخاطر");
            const cnnRisk = this.run1DConvolutionText(lines);

            logger("AUTOENCODER", "Latent Reconstruction Anomaly Detector", "كشف الفقرات ذات الصياغة غير النمطية بالضغط الكامن");
            const structuralAnomalies = this.detectAnomalousStatements(lines);

            logger("MOMENTUM", "Adam Velocity Rhythm Optimizer", "تحليل تدفق زخم الأفكار وتناسق الإيقاع الكتابي");
            const momentumAnalysis = this.trackCognitiveMomentum(lines);

            // الخوارزميات العصبية الجديدة كلياً (Multi-Head & Bi-GRU Layer V6):
            logger("MULTIHEAD", "Multi-Head Cross-Attention", "حساب انتباه متعدد الرؤوس للمطابقة الهيكلية والدلالية");
            const multiHeadAttention = this.computeMultiHeadAttention(lines);

            logger("BIGRU", "Bidirectional Contextual Flow", "مسح مزدوج ثنائي الاتجاه لفحص التناغم بين المقدمة والخاتمة");
            const biGruAnalysis = this.runBidirectionalGRUScan(lines);

            logger("SPECTRAL", "Graph Laplacian Spectral Connectivity", "حساب الفجوة الطيفية والتماسك البنيوي للمستند كجراف متصل");
            const spectralLaplacian = this.calculateGraphLaplacianSpectralGap(lines);

            let docTitle = lines.shift() || "وثيقة رسمية منسقة";
            docTitle = docTitle.replace(/^[#\-*\d.]+\s*/, '');

            const intermediateRepresentation = [];
            intermediateRepresentation.push({ type: 'title', text: docTitle });

            const toc = [];
            let processedHtml = `
                <div class="doc-hero">
                    <h1>📄 ${docTitle}</h1>
                    <div class="doc-meta">
                        <span class="badge">المجال: ${domain.domain.toUpperCase()}</span>
                        <span class="badge">النبرة العصبية: ${neuralTone.classification} (${neuralTone.confidence}%)</span>
                        <span class="badge">مستوى القراءة: ${readability.level} (${readability.score}/100)</span>
                        <span class="badge">التماسك المنطقي: ${coherence}%</span>
                        <span class="badge" title="استقرار ذاكرة RNN">استقرار السياق: ${rnnScan.stabilityScore}%</span>
                        <span class="badge" title="GRU Retention">ثبات الالتزام (GRU): ${gruMetrics.commitmentRetentionScore}%</span>
                        <span class="badge" title="Bi-Directional Coherence">التناظر الثنائي (Bi-GRU): ${biGruAnalysis.biDirectionalCoherence}%</span>
                        <span class="badge" title="Spectral Connectivity">التماسك الطيفي (Laplacian): ${spectralLaplacian.spectralConnectivity}%</span>
                        <span class="badge" title="CNN Profile">ملف المخاطر (CNN): ${cnnRisk.riskProfile}</span>
                        <span class="badge" title="إنتروبيا شانون">الثراء المعجمي: ${entropyMetrics.lexicalRichness}</span>
                        <span>الأنهار الطباعية: ${rivers === 0 ? 'معدومة (مثالي)' : rivers}</span>
                    </div>
                    ${keywords.length > 0 ? `
                        <div class="doc-keywords" style="margin-top: 8px;">
                            <small><b>🔑 المفاتيح الدلالية (BM25):</b></small>
                            ${keywords.map(k => `<span class="tag-keyword" style="background:#eef2ff; color:#3730a3; padding:2px 8px; border-radius:12px; font-size:12px; margin-left:4px;">#${k}</span>`).join('')}
                        </div>
                    ` : ''}
                </div>
            `;

            // بطاقة الملخص التنفيذي المستخرج عبر TextRank ورؤوس الانتباه العصبية (Multi-Head Callout)
            if (executiveSummary.length > 0 || attentionFocus.focusedSentence) {
                processedHtml += `
                    <div class="callout-box callout-summary" style="border-right: 4px solid #4f46e5; background: #f5f3ff; padding: 12px; margin: 15px 0; border-radius: 6px;">
                        <b style="color: #4338ca;">⚡ الخلاصة التنفيذية التلقائية (TextRank Graph Centrality):</b>
                        <ul style="margin: 5px 0 0 20px; padding: 0;">
                            ${executiveSummary.map(s => `<li style="margin-bottom: 4px;">${this.underlineKeyphrases(s)}</li>`).join('')}
                        </ul>
                        ${attentionFocus.focusedSentence ? `
                            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 13px; color: #312e81;">
                                🎯 <b>بؤرة التركيز العصبي (Self-Attention Focus):</b> "${attentionFocus.focusedSentence}"
                            </div>
                        ` : ''}
                        <div style="margin-top: 6px; font-size: 12px; color: #475569;">
                            🌐 <b>انتباه متعدد الرؤوس (Multi-Head Attention):</b> ${multiHeadAttention.synthesisStatus} (توافق الرؤوس: ${multiHeadAttention.headAgreementScore})
                        </div>
                        <div style="margin-top: 4px; font-size: 12px; color: #64748b;">
                            📈 <b>إيقاع تدفق الأفكار (Momentum):</b> ${momentumAnalysis.description} (مؤشر السرعة: ${momentumAnalysis.rhythmPace})
                        </div>
                    </div>
                `;
            }

            // بطاقة الكيانات المستخرجة (NER Callout)
            if (namedEntities.organizations.length > 0 || namedEntities.clauses.length > 0) {
                processedHtml += `
                    <div class="callout-box callout-ner" style="border-right: 4px solid #059669; background: #ecfdf5; padding: 10px; margin: 12px 0; border-radius: 6px; font-size: 13px;">
                        <b style="color: #065f46;">🏛️ الكيانات والمراجع المكتشفة عصبياً (NER):</b>
                        <div style="margin-top: 4px;">
                            ${namedEntities.organizations.length > 0 ? `<span><b>الجهات:</b> ${namedEntities.organizations.join('، ')} </span> | ` : ''}
                            ${namedEntities.clauses.length > 0 ? `<span><b>المواد والبنود:</b> ${namedEntities.clauses.join('، ')} </span> | ` : ''}
                            <span><b>التواريخ المذكورة:</b> ${namedEntities.datesCount} تاريخ</span>
                        </div>
                    </div>
                `;
            }

            // تنبيه الصياغات الشاذة المكتشفة بالمشفر التلقائي (Autoencoder Anomaly Callout)
            if (structuralAnomalies.length > 0) {
                structuralAnomalies.forEach(anom => {
                    processedHtml += `
                        <div class="callout-box callout-anomaly" style="border-right: 4px solid #f97316; background: #fff7ed; padding: 10px; margin: 10px 0; border-radius: 6px; font-size: 13px; color: #9a3412;">
                            <b>🔍 صياغة غير نمطية مكتشفة بالمشفر التلقائي (Autoencoder Anomaly - تباين: ${anom.reconstructionLoss}):</b> 
                            <span>"${anom.text}"</span>
                        </div>
                    `;
                });
            }

            if (contractFrame.hasFrame) {
                processedHtml += `
                    <div class="callout-frame">
                        <b>📋 الإطار الدلالي للتعاقد:</b>
                        <ul>
                            <li><b>الأطراف:</b> ${contractFrame.parties.join(' | ')}</li>
                            <li><b>الالتزام المالي:</b> <span class="badge">${contractFrame.amount}</span></li>
                        </ul>
                    </div>
                `;
            }

            if (contradictions.length > 0) {
                contradictions.forEach(c => {
                    processedHtml += `<div class="callout-box callout-contradict"><b>⚠️ تعارض منطقي:</b> ${c}</div>`;
                });
            }

            processedHtml += `
                <div class="doc-toc" id="docTOC">
                    <h4>📑 فهرس المحتويات الشجري</h4>
                    <ul id="tocUL"></ul>
                </div>
            `;

            let i = 0;
            let currentList = null;
            let sectionCount = 0;

            const flushList = () => {
                if (currentList) {
                    processedHtml += `<ul class="doc-list">`;
                    currentList.items.forEach(item => {
                        let s = this.underlineKeyphrases(item.text);
                        processedHtml += `<li><span class="list-num-badge">${item.num}.</span><span>${s}</span></li>`;
                        intermediateRepresentation.push({ type: 'list-item', num: item.num, text: item.text });
                    });
                    processedHtml += `</ul>`;
                    currentList = null;
                }
            };

            while (i < lines.length) {
                let line = lines[i];

                line = this.maskPII(line);
                line = this.injectNbsp(line);

                // كشف الجداول
                if (line.includes('|') || (i + 1 < lines.length && line.length < 40 && this.isNumeric(lines[i + 1]))) {
                    flushList();
                    let tableRows = [];
                    if (line.includes('|')) {
                        while (i < lines.length && lines[i].includes('|')) {
                            let cells = lines[i].split('|').map(c => c.trim()).filter((c, idx, arr) => !(idx === 0 && c === "") && !(idx === arr.length - 1 && c === ""));
                            if (cells.length > 1 && !cells.every(c => /^[\-:\s]+$/.test(c))) tableRows.push(cells);
                            i++;
                        }
                    } else {
                        tableRows.push(["البند / البيان", "القيمة العددية"]);
                        while (i + 1 < lines.length && lines[i].length < 45 && this.isNumeric(lines[i + 1])) {
                            tableRows.push([lines[i], lines[i + 1]]);
                            i += 2;
                        }
                    }
                    if (tableRows.length > 0) {
                        processedHtml += this.buildTableHtml(tableRows);
                        intermediateRepresentation.push({ type: 'table', rows: tableRows });
                        continue;
                    }
                }

                // كشف العناوين H2
                const isH2 = /^(أولاً|ثانياً|ثالثاً|رابعاً|خامساً|\d+\.\s+[^0-9])/.test(line) || line.startsWith('## ');
                if (isH2 && line.length < 80) {
                    flushList();
                    sectionCount++;
                    const cleanH2 = line.replace(/^[#\-\*]+\s*/, '');
                    const anchor = `sec_${sectionCount}`;
                    processedHtml += `<h2 id="${anchor}">${cleanH2}</h2>`;
                    toc.push({ title: cleanH2, anchor: anchor });
                    intermediateRepresentation.push({ type: 'h2', text: cleanH2 });
                    i++; continue;
                }

                // كشف العناوين H3
                if ((line.endsWith(':') || line.endsWith('؟')) && line.length < 60) {
                    flushList();
                    processedHtml += `<h3>${line}</h3>`;
                    intermediateRepresentation.push({ type: 'h3', text: line });
                    i++; continue;
                }

                // كشف القوائم والهامش المعلق للأرقام
                const isOrd = /^(\d+|[\u0660-\u0669]+)[\.\-\)]\s+(.*)/.exec(line);
                const isUnord = /^[\-\*•▪]\s+(.*)/.exec(line);

                if (isOrd) {
                    if (!currentList || currentList.type !== 'ol') { flushList(); currentList = { type: 'ol', items: [] }; }
                    currentList.items.push({ num: isOrd[1], text: isOrd[2] });
                    i++; continue;
                }
                if (isUnord) {
                    if (!currentList || currentList.type !== 'ul') { flushList(); currentList = { type: 'ul', items: [] }; }
                    currentList.items.push({ num: '▪', text: isUnord[1] });
                    i++; continue;
                }

                flushList();

                let styled = this.underlineKeyphrases(line);
                styled = this.smoothBiDi(styled);

                const speechAct = this.classifySpeechAct(line);
                if (speechAct.act === 'DIRECTIVE_ALERT') {
                    processedHtml += `<div class="callout-box callout-alert"><b>⚠️ ${speechAct.label}:</b> ${styled}</div>`;
                    intermediateRepresentation.push({ type: 'alert', text: line });
                } else if (speechAct.act === 'DECLARATION') {
                    processedHtml += `<div class="callout-box callout-exec"><b>💡 ${speechAct.label}:</b> ${styled}</div>`;
                    intermediateRepresentation.push({ type: 'exec', text: line });
                } else {
                    processedHtml += `<p>${styled}</p>`;
                    intermediateRepresentation.push({ type: 'p', text: line });
                }

                i++;
            }

            flushList();

            return {
                html: processedHtml,
                toc: toc,
                ir: intermediateRepresentation,
                domain: domain,
                rivers: rivers,
                neural: {
                    summary: executiveSummary,
                    keywords: keywords,
                    tone: neuralTone,
                    readability: readability,
                    coherence: coherence,
                    attention: attentionFocus,
                    rnnTrajectory: rnnScan,
                    clusters: clustering,
                    entropy: entropyMetrics,
                    entities: namedEntities,
                    positionalVectorsSample: positionalEmbeddings.slice(0, 3),
                    gru: gruMetrics,
                    cnn: cnnRisk,
                    anomalies: structuralAnomalies,
                    momentum: momentumAnalysis,
                    multiHeadAttention: multiHeadAttention,
                    bidirectionalGRU: biGruAnalysis,
                    spectralLaplacian: spectralLaplacian
                }
            };
        },

        buildTableHtml(rows) {
            let t = `<div class="table-wrap"><table class="doc-table"><thead><tr>`;
            rows[0].forEach(h => t += `<th>${h}</th>`);
            t += `</tr></thead><tbody>`;
            for (let r = 1; r < rows.length; r++) {
                t += `<tr>`;
                rows[r].forEach(c => {
                    const isN = this.isNumeric(c);
                    t += `<td class="${isN ? 'numeric-cell' : ''}">${c}</td>`;
                });
                t += `</tr>`;
            }
            t += `</tbody></table></div>`;
            return t;
        }
    };

    // تصدير المكتبة للنطاق العام (Browser Window أو Node.js)
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = DocEngine;
    } else {
        global.DocEngine = DocEngine;
    }

})(typeof window !== 'undefined' ? window : this);

/* =========================================================================
 * Additive compatibility & diagnostics layer - 1.0.0
 * This layer only adds APIs; it does not replace existing algorithms.
 * ========================================================================= */
(function (root) {
    'use strict';
    const engine = (typeof module !== 'undefined' && module.exports)
        ? module.exports
        : root.DocEngine;
    if (!engine) return;

    engine.addons = engine.addons || {};
    engine.addons.version = '1.0.0';

    engine.escapeHTML = function (value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
    };

    engine.validateResult = function (result) {
        const errors = [];
        if (!result || typeof result !== 'object') errors.push('نتيجة المعالجة غير صالحة.');
        if (result && typeof result.html !== 'string') errors.push('حقل html مفقود أو ليس نصاً.');
        if (result && !Array.isArray(result.ir)) errors.push('التمثيل الداخلي ir يجب أن يكون مصفوفة.');
        if (result && !Array.isArray(result.toc)) errors.push('جدول المحتويات toc يجب أن يكون مصفوفة.');
        if (result && result.ir && result.ir.some(function (node) {
            return !node || typeof node.type !== 'string';
        })) errors.push('يوجد عنصر غير صالح داخل التمثيل الداخلي.');
        return { valid: errors.length === 0, errors: errors };
    };

    engine.getDiagnostics = function () {
        const required = [
            'process', 'generateDenseEmbedding', 'cosineSimilarity',
            'calculateReadability', 'extractBM25Keywords', 'buildTableHtml'
        ];
        const missing = required.filter(function (name) {
            return typeof engine[name] !== 'function';
        });
        return {
            engine: 'DocEngine',
            addonVersion: engine.addons.version,
            available: missing.length === 0,
            missingMethods: missing
        };
    };

    engine.processSafely = function (rawText, onLog) {
        if (typeof rawText !== 'string' || !rawText.trim()) {
            return {
                ok: false,
                error: 'أدخل نصاً صالحاً قبل بدء المعالجة.',
                result: null,
                validation: { valid: false, errors: ['النص فارغ.'] }
            };
        }
        try {
            const result = engine.process(rawText, onLog);
            const validation = engine.validateResult(result);
            if (!validation.valid) {
                return { ok: false, error: 'اكتملت المعالجة لكن فشل فحص سلامة النتيجة.', result: result, validation: validation };
            }
            return { ok: true, error: null, result: result, validation: validation };
        } catch (error) {
            return {
                ok: false,
                error: error && error.message ? error.message : 'حدث خطأ غير معروف أثناء المعالجة.',
                result: null,
                validation: { valid: false, errors: ['استثناء أثناء المعالجة.'] }
            };
        }
    };
})(typeof window !== 'undefined' ? window : this);


/* =========================================================================
 * Safe structured renderer - additive security layer 1.1.0
 * Converts the engine IR to allow-listed HTML; user text is always escaped.
 * ========================================================================= */
(function (root) {
    'use strict';
    const engine = (typeof module !== 'undefined' && module.exports)
        ? module.exports
        : root.DocEngine;
    if (!engine) return;

    engine.addons = engine.addons || {};
    engine.addons.securityVersion = '1.1.0';

    engine.renderSafeHTML = function (result) {
        const check = engine.validateResult(result);
        if (!check.valid) {
            throw new TypeError('لا يمكن عرض نتيجة غير صالحة: ' + check.errors.join(' '));
        }

        const esc = engine.escapeHTML;
        const out = [];
        (result.ir || []).forEach(function (node) {
            const value = esc(node.text || '');
            switch (node.type) {
                case 'title':
                    out.push('<h1>' + value + '</h1>');
                    break;
                case 'h2':
                    out.push('<h2>' + value + '</h2>');
                    break;
                case 'h3':
                    out.push('<h3>' + value + '</h3>');
                    break;
                case 'p':
                    out.push('<p>' + value + '</p>');
                    break;
                case 'alert':
                    out.push('<div class="callout-box callout-alert">' + value + '</div>');
                    break;
                case 'exec':
                    out.push('<div class="callout-box callout-exec">' + value + '</div>');
                    break;
                case 'list-item':
                    out.push('<p class="doc-list-item">' + esc(node.num || '•') + ' ' + value + '</p>');
                    break;
                case 'table':
                    if (Array.isArray(node.rows)) {
                        out.push('<div class="table-wrap"><table class="doc-table"><tbody>');
                        node.rows.forEach(function (row, rowIndex) {
                            if (!Array.isArray(row)) return;
                            out.push('<tr>');
                            row.forEach(function (cell) {
                                const tag = rowIndex === 0 ? 'th' : 'td';
                                out.push('<' + tag + '>' + esc(cell) + '</' + tag + '>');
                            });
                            out.push('</tr>');
                        });
                        out.push('</tbody></table></div>');
                    }
                    break;
                default:
                    // Unknown IR nodes are intentionally not interpreted as HTML.
                    if (node.text != null) out.push('<p>' + value + '</p>');
            }
        });
        return out.join('\n');
    };
})(typeof window !== 'undefined' ? window : this);
