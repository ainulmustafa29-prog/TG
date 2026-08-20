/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TemporaryEmailCard } from './components/TemporaryEmailCard';
import { LiveInbox } from './components/LiveInbox';
import { MessageReader } from './components/MessageReader';
import { HowItWorks } from './components/HowItWorks';
import { Features } from './components/Features';
import { PrivacySection } from './components/PrivacySection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import {
  ConfirmNewEmailModal,
  CustomEmailModal,
  QrCodeModal,
  DeleteAccountModal,
} from './components/Modals';
import { MailboxProvider, useMailbox } from './context/MailboxContext';

const MainContent: React.FC = () => {
  const {
    email,
    selectedMessage,
    clearSelectedMessage,
    createFreshMailbox,
    deleteCurrentAccount,
    isCreatingMailbox,
  } = useMailbox();

  const [isNewEmailModalOpen, setIsNewEmailModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);

  const handleConfirmNewEmail = async (deleteOld: boolean) => {
    if (deleteOld) {
      await deleteCurrentAccount();
    } else {
      await createFreshMailbox();
    }
    setIsNewEmailModalOpen(false);
  };

  const handleConfirmDeleteMailbox = async () => {
    await deleteCurrentAccount();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Navigation Header */}
      <Header onOpenNewEmailModal={() => setIsNewEmailModalOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero onOpenNewEmailModal={() => setIsNewEmailModalOpen(true)} />

        {/* Temporary Email Address Card */}
        <TemporaryEmailCard
          onOpenNewEmailModal={() => setIsNewEmailModalOpen(true)}
          onOpenCustomModal={() => setIsCustomModalOpen(true)}
          onOpenQrModal={() => setIsQrModalOpen(true)}
          onOpenDeleteModal={() => setIsDeleteAccountModalOpen(true)}
        />

        {/* Live Inbox or Message Reader */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-12">
          {selectedMessage ? (
            <MessageReader onBack={clearSelectedMessage} />
          ) : (
            <LiveInbox onOpenNewEmailModal={() => setIsNewEmailModalOpen(true)} />
          )}
        </div>

        {/* Informational & Marketing Sections */}
        <HowItWorks />
        <Features />
        <PrivacySection />
        <FaqSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Global Modals */}
      <ConfirmNewEmailModal
        isOpen={isNewEmailModalOpen}
        onClose={() => setIsNewEmailModalOpen(false)}
        onConfirm={handleConfirmNewEmail}
        isProcessing={isCreatingMailbox}
      />

      <CustomEmailModal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
      />

      <QrCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        email={email}
      />

      <DeleteAccountModal
        isOpen={isDeleteAccountModalOpen}
        onClose={() => setIsDeleteAccountModalOpen(false)}
        onConfirm={handleConfirmDeleteMailbox}
        email={email}
      />

      {/* Floating Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <MailboxProvider>
      <MainContent />
    </MailboxProvider>
  );
}
