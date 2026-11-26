const { z } = require('zod');
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

/**
 * CONTRACT TESTING — Telemetry & Mobile Events
 * Ensures mobile telemetry payload matches app/api/telemetry/mobile-events/route.js.
 */

const mobileEventItemSchema = z.object({
    user_id: z.string().uuid().optional(),
    event_type: z.string().min(1).max(128),
    route: z.string().max(256).optional(),
    failure_reason: z.string().max(512).optional(),
    android_version: z.string().max(64).optional(),
    device_info: z.record(z.string(), z.unknown()).optional(),
});

const mobileEventsBatchSchema = z.object({
    events: z.array(mobileEventItemSchema).min(1).max(100),
});

test.describe('Contract Tests: Mobile Telemetry Envelope', () => {
    test('mobile telemetry route & Dart client agree on { events: [...] } batch schema', () => {
        const routeSrc = fs.readFileSync(
            path.join(__dirname, '../../app/api/telemetry/mobile-events/route.js'),
            'utf8'
        );
        const dartSrc = fs.readFileSync(
            path.join(__dirname, '../../mobile/lib/v2/core/api/api_client.dart'),
            'utf8'
        );

        expect(routeSrc).toContain('events');
        expect(routeSrc).toContain('event_type');
        expect(dartSrc).toContain("'/api/telemetry/mobile-events'");
        expect(dartSrc).toContain("'events': [payloadEvent]");

        const validBatch = {
            events: [
                {
                    user_id: '123e4567-e89b-12d3-a456-426614174000',
                    event_type: 'TEST_SUBMITTED',
                    route: '/test/abc-123',
                    android_version: '14',
                    device_info: { score: 620, timeTaken: 120 },
                },
            ],
        };

        expect(() => mobileEventsBatchSchema.parse(validBatch)).not.toThrow();
    });

    test('rejects legacy unwrapped payload missing events array', () => {
        const invalidPayload = {
            event_type: 'TEST_SUBMITTED',
            timestamp: Date.now(),
        };

        expect(() => mobileEventsBatchSchema.parse(invalidPayload)).toThrow();
    });
});
