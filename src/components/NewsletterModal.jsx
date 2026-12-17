import { useState } from "react";
import { CircleCheck } from "lucide-react";

import { useSite } from "../context/useSite";

import "../styles/newsletterModal.css";

export default function NewsletterModal({ isOpen, onClose }) {
    const { settings } = useSite();

    const [email, setEmail] = useState("");
    const [consentGiven, setConsentGiven] = useState(false);
    // { type: "success" | "error", message } or null
    const [status, setStatus] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) {
        return null;
    }

    async function handleSubmit(event) {
        event.preventDefault();

        setIsSubmitting(true);
        setStatus(null);

        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/newsletter/subscribe/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        consent_given: consentGiven
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                console.error("Newsletter API error:", data);
                throw new Error("Could not complete the subscription.");
            }

            setStatus({
                type: "success",
                message:
                    "Almost done — check your inbox to confirm your subscription."
            });
            // The message stays until the visitor closes the popup.
            setEmail("");
            setConsentGiven(false);
        } catch (error) {
            console.error(error);

            setStatus({
                type: "error",
                message:
                    "Sorry, something went wrong. Please try again in a moment."
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleClose() {
        setStatus(null);
        onClose();
    }

    return (
        <div className="newsletter-overlay">
            <div className="newsletter-modal">
                <button
                    type="button"
                    className="newsletter-close"
                    onClick={handleClose}
                    aria-label="Close newsletter form"
                >
                    ×
                </button>

                <h2>
                    {settings?.newsletter_title ?? "Get the Latest News to Your Inbox"}
                </h2>

                <p>
                    {settings?.newsletter_text ??
                        "Subscribe to our newsletter to receive news and updates."}
                </p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="newsletter-email">
                        Enter your email here *
                    </label>

                    <input
                        id="newsletter-email"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                    />

                    <label className="newsletter-consent">
                        <input
                            type="checkbox"
                            checked={consentGiven}
                            onChange={(event) =>
                                setConsentGiven(event.target.checked)
                            }
                            required
                        />

                        <span>
                            {settings?.newsletter_consent_text ??
                                "I agree to receive news and updates from Young BM Network."}
                        </span>
                    </label>

                    {status && (
                        <p
                            className={`newsletter-status newsletter-status--${status.type}`}
                            role="status"
                        >
                            {status.type === "success" && (
                                <CircleCheck size={22} aria-hidden="true" />
                            )}
                            {status.message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Signing up..." : "Sign Up"}
                    </button>
                </form>
            </div>
        </div>
    );
}