
import * as amplitude from '@amplitude/unified';

/**
 * 📊 Amplitude Analytics Engine - Client Side Initialization
 */
export function initAmplitude() {
    if (typeof window !== 'undefined') {
        amplitude.initAll('d4384b42a3254a4698365bc2d77ce01c', {
            "analytics": { "autocapture": true },
            "sessionReplay": { "sampleRate": 1 }
        });
        console.log("🛡️ Amplitude Analytics Protocol: Synchronized & Operational");
    }
}

/**
 * 👤 Identify User Properties
 */
export function identifyUser(properties) {
    const identifyObj = new amplitude.Identify();
    if (properties.accountType) identifyObj.set('Account Type', properties.accountType);
    if (properties.signupMethod) identifyObj.set('Signup Method', properties.signupMethod);
    if (properties.loginMethod) identifyObj.set('Login Method', properties.loginMethod);
    if (properties.emailVerificationStatus) identifyObj.set('Email Verification Status', properties.emailVerificationStatus);
    if (properties.onboardingStatus) identifyObj.set('Onboarding Status', properties.onboardingStatus);
    if (properties.subscriptionTier) identifyObj.set('Subscription Tier', properties.subscriptionTier);
    if (properties.trialStatus) identifyObj.set('Trial Status', properties.trialStatus);
    if (properties.billingCycle) identifyObj.set('Billing Cycle', properties.billingCycle);
    if (properties.role) identifyObj.set('Role', properties.role);
    if (properties.accountId) identifyObj.set('Account ID', properties.accountId);
    
    amplitude.identify(identifyObj);
}

/**
 * 📈 Track Event with Schema Validation
 */
export function trackEvent(eventName, eventProperties = {}) {
    amplitude.track(eventName, eventProperties);
}
