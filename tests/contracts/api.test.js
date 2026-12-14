const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const {
    apiContractRegistry,
    contentQualityQuerySchema,
    contentQualityReviewSchema,
    playVerifyBodySchema,
    runtimeHealthResponseSchema,
    standardErrorSchema,
} = require('../../lib/contracts/api.cjs');

test.describe('API Contract Registry & Live Route Alignment', () => {
    test('registers enterprise-controlled routes and backing route handlers exist on disk', () => {
        expect(apiContractRegistry['/api/admin/content-quality']).toBeTruthy();
        expect(apiContractRegistry['/api/admin/runtime-health']).toBeTruthy();
        expect(apiContractRegistry['/api/subscription/play/verify']).toBeTruthy();

        for (const routePath of Object.keys(apiContractRegistry)) {
            const rel = routePath.replace(/^\/api\//, '');
            const handlerFile = path.join(__dirname, '../../app/api', rel, 'route.js');
            expect(fs.existsSync(handlerFile), `Missing handler for ${routePath}`).toBeTruthy();
        }
    });

    test('critical RAG, OMR, Challenge, and Billing routes enforce strict contracts', () => {
        const doubtsSolve = fs.readFileSync(path.join(__dirname, '../../app/api/doubts/solve/route.js'), 'utf8');
        expect(doubtsSolve).toContain('retrieveDoubtGrounding');

        const ncertExplain = fs.readFileSync(path.join(__dirname, '../../app/api/ncert/explain/route.js'), 'utf8');
        expect(ncertExplain).toContain('retrieveDoubtGrounding');

        const testsGen = fs.readFileSync(path.join(__dirname, '../../app/api/tests/generate/route.js'), 'utf8');
        expect(testsGen).toContain('generateRagGroundedQuestions');
        expect(testsGen).toContain('shortfall');
        expect(testsGen).toContain('if (questions.length < limit && !hasScopedSelection)');

        const challengeDetails = fs.readFileSync(path.join(__dirname, '../../app/api/challenge/details/route.js'), 'utf8');
        expect(challengeDetails).not.toContain('correct_option: q.correct_option');
        expect(challengeDetails).toContain('difficulty:');

        const challengeSubmit = path.join(__dirname, '../../app/api/challenge/submit/route.js');
        expect(fs.existsSync(challengeSubmit)).toBeTruthy();
    });

    test('validates admin content-quality query defaults and bounds', () => {
        expect(contentQualityQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
        expect(contentQualityQuerySchema.parse({ page: '2', limit: '50' })).toEqual({ page: 2, limit: 50 });
        expect(() => contentQualityQuerySchema.parse({ page: '0' })).toThrow();
        expect(() => contentQualityQuerySchema.parse({ limit: '1000' })).toThrow();
    });

    test('validates content review decisions', () => {
        expect(contentQualityReviewSchema.parse({ action: 'approve', questionId: 'q_123' }).action).toBe('approve');
        expect(contentQualityReviewSchema.parse({ action: 'reject', questionId: 42 }).questionId).toBe(42);
        expect(() => contentQualityReviewSchema.parse({ action: 'delete', questionId: 42 })).toThrow();
    });

    test('validates Google Play verification payload shape', () => {
        expect(playVerifyBodySchema.parse({
            purchaseToken: 'purchase_token_12345',
            productId: 'neet_pro_monthly',
        }).productId).toBe('neet_pro_monthly');
        expect(() => playVerifyBodySchema.parse({ purchaseToken: 'short', productId: 'x' })).toThrow();
        expect(() => playVerifyBodySchema.parse({
            purchaseToken: 'purchase_token_12345',
            productId: 'unapproved_subscription',
        })).toThrow();
    });

    test('validates runtime health does not require fake external SLOs', () => {
        const payload = {
            active_sessions: 0,
            bridge_timeout_rate: 0,
            recovery_failure_rate: 0,
            recovery_success_rate: 100,
            memory_pressure_count: 0,
            long_task_count: 0,
            offline_replay_failures: 0,
            fraud_signals_count: 0,
            circuit_breaker_opens: 0,
            crash_free_rate: null,
            submission_integrity_rate: null,
            api_uptime: null,
            unavailable_metrics: ['crash_free_rate', 'submission_integrity_rate', 'api_uptime'],
            boot_failures: {},
            recent_events: [],
            feature_flags: [],
        };

        expect(runtimeHealthResponseSchema.parse(payload).unavailable_metrics).toHaveLength(3);
    });

    test('validates normalized error envelope', () => {
        expect(standardErrorSchema.parse({
            error: 'Unauthorized',
            code: 'UNAUTHORIZED',
            requestId: 'req_123',
        }).code).toBe('UNAUTHORIZED');
    });

    test('enforces Chapterwise 3-level DPP API and Doubt image OCR fallback contracts', () => {
        const dppHandler = fs.readFileSync(path.join(__dirname, '../../app/api/dpp/route.js'), 'utf8');
        expect(dppHandler).toContain('dpp_attempts');
        expect(dppHandler).toContain('export async function GET');
        expect(dppHandler).toContain('export async function POST');
        expect(dppHandler).toContain('export async function DELETE');

        const aiEngine = fs.readFileSync(path.join(__dirname, '../../lib/ai-engine.js'), 'utf8');
        expect(aiEngine).toContain('extractTextWithOcrFallback');
        expect(aiEngine).toContain('Scanned Question OCR Text');
    });
});
