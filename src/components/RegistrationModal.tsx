import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { X } from 'lucide-react';
import type { HackathonCategory } from '../types';
import { RegistrationForm } from './RegistrationForm';

interface RegistrationModalProps {
  selectedCategory: HackathonCategory | null;
  /** Milliseconds after landing before the modal opens by itself. */
  autoOpenDelayMs?: number;
}

/**
 * The registration form as a pop-up, opened automatically a few seconds after landing and again
 * from the floating badge on the right.
 *
 * It closes only through the X: clicking the backdrop and pressing Escape are both disabled, so a
 * half-filled form is never lost to a stray click outside it.
 */
export function RegistrationModal({
  selectedCategory,
  autoOpenDelayMs = 3000,
}: RegistrationModalProps) {
  const [open, setOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(true);
      setHasAutoOpened(true);
    }, autoOpenDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoOpenDelayMs]);

  return (
    <>
      <button
        type="button"
        className={`sb-reg-fab${hasAutoOpened ? '' : ' sb-reg-fab--waiting'}`}
        onClick={() => setOpen(true)}
        aria-label="Open the registration form"
      >
        {/* The button carries no visible text, so its accessible name comes from the
            aria-label above; the logo itself is decorative. */}
        <img src="/images/logo.png" alt="" width={52} height={52} aria-hidden="true" />
      </button>

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        centered
        width={960}
        // Only the X closes this: a misclick on the backdrop, or a reflexive Escape, would throw
        // away whatever has been typed so far.
        maskClosable={false}
        keyboard={false}
        closable={false}
        destroyOnHidden={false}
        className="sb-reg-modal"
        rootClassName="sb-reg-modal-root"
      >
        <div className="sb-reg-modal-grid">
          <aside className="sb-reg-modal-aside">
            <img
              src="/images/logo.png"
              alt="SuperBae"
              className="sb-reg-modal-logo"
              width={64}
              height={64}
            />
            <h2 className="font-display sb-reg-modal-title">
              Enter the Creative Hackathon
            </h2>
            <p className="sb-reg-modal-sub">
              Five tracks. One winner in each. Register for ₹99 and put your work in front of the
              SuperBae creative team.
            </p>

            <ul className="sb-reg-modal-points">
              <li>
                <strong>₹5,000</strong> cash prize per category
              </li>
              <li>Certificate for every verified participant</li>
              <li>Submissions close 24/12/2026</li>
            </ul>
          </aside>

          <div className="sb-reg-modal-main">
            <button
              type="button"
              className="sb-reg-modal-close"
              onClick={() => setOpen(false)}
              aria-label="Close the registration form"
            >
              <X size={20} />
            </button>

            <div className="sb-reg-modal-scroll">
              <RegistrationForm
                selectedCategory={selectedCategory}
                className="sb-reg-modal-form"
              />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
