import { useState } from 'react';
import { Lead, LeadStatus } from '../../../../types';
import { generateColdEmail } from '../../../../services/geminiService';
import { emailService } from '../../../../services/emailService';
import { useToast } from '../../../../contexts/ToastContext';

type EmailSendStatus = 'idle' | 'success' | 'error';

export function useEmailGenerator(workspaceId: string | undefined, onLeadStatusUpdate: (leadId: string, status: LeadStatus) => void) {
    const toast = useToast();
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [generatedEmail, setGeneratedEmail] = useState('');
    const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [emailSendStatus, setEmailSendStatus] = useState<EmailSendStatus>('idle');
    const [emailErrorMessage, setEmailErrorMessage] = useState('');

    const handleGenerateEmail = async (lead: Lead) => {
        setSelectedLead(lead);
        setIsGeneratingEmail(true);
        setGeneratedEmail('');
        setEmailErrorMessage('');

        try {
            const email = await generateColdEmail(lead);
            setGeneratedEmail(email);

            // Show success toast
            toast.success(
                'Email generated!',
                `AI-powered email ready for ${lead.storeName}`
            );
        } catch (error: any) {
            const errorMsg = error.message || 'Failed to generate email';
            setEmailErrorMessage(errorMsg);
            setGeneratedEmail('');

            // Show error toast with the detailed message
            toast.error(
                'Email Generation Failed',
                errorMsg
            );

            console.error('Email generation failed:', error);
        } finally {
            setIsGeneratingEmail(false);
        }
    };

    const handleSendEmail = async () => {
        if (!selectedLead || !generatedEmail) return;

        setIsSendingEmail(true);
        setEmailSendStatus('idle');
        setEmailErrorMessage('');

        try {
            // Extract subject from email (first line)
            const emailLines = generatedEmail.split('\n');
            const subject = emailLines[0]?.replace(/^Subject:\s*/i, '').trim() ||
                `Partnership Opportunity with ${selectedLead.storeName}`;

            // Remove subject line from body if it exists
            const body = emailLines[0]?.match(/^Subject:/i)
                ? emailLines.slice(1).join('\n').trim()
                : generatedEmail;

            const result = await emailService.sendEmail({
                to: selectedLead.email,
                subject,
                body,
                leadId: selectedLead.id,
                workspaceId: workspaceId,
                recipientName: selectedLead.ownerName,
                storeName: selectedLead.storeName,
            });

            if (result.success) {
                setEmailSendStatus('success');

                onLeadStatusUpdate(selectedLead.id, LeadStatus.CONTACTED);

                toast.success(
                    'Email sent successfully!',
                    `Sent to ${selectedLead.storeName}`
                );

                window.dispatchEvent(new CustomEvent('refresh-quota'));

                setTimeout(() => {
                    setSelectedLead(null);
                    setGeneratedEmail('');
                    setEmailSendStatus('idle');
                }, 2000);
            } else {
                setEmailSendStatus('error');
                const errorMsg = result.error || 'Failed to send email';
                setEmailErrorMessage(errorMsg);
                toast.error('Failed to send email', errorMsg);
            }
        } catch (error: any) {
            setEmailSendStatus('error');
            setEmailErrorMessage(error.message || 'An unexpected error occurred');
            console.error('Email sending failed:', error);
        } finally {
            setIsSendingEmail(false);
        }
    };

    const closeEmailModal = () => {
        setSelectedLead(null);
        setGeneratedEmail('');
        setEmailSendStatus('idle');
        setEmailErrorMessage('');
    };

    return {
        selectedLead,
        generatedEmail,
        isGeneratingEmail,
        isSendingEmail,
        emailSendStatus,
        emailErrorMessage,
        handleGenerateEmail,
        handleSendEmail,
        closeEmailModal,
    };
}
