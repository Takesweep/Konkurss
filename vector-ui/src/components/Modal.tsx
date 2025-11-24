import { createSignal, createEffect, onCleanup, Show, JSX } from "solid-js";
import Text from "./Text.tsx";
import Button from "./Button.tsx";
import "./Modal.css";

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	children: JSX.Element;
	size?: 'sm' | 'md' | 'lg' | 'xl';
	showCloseButton?: boolean;
	closeOnOverlayClick?: boolean;
	class?: string;
	loading?: boolean;
}

export const Modal = (props: ModalProps) => {
	const [_focusedElement, _setFocusedElement] = createSignal<HTMLElement | null>(null);
	let modalRef: HTMLDivElement | undefined;
	let previousFocus: HTMLElement | null = null;

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && props.isOpen) {
			props.onClose();
		}
		if (event.key === 'Tab' && modalRef) {
			const focusableElements = modalRef.querySelectorAll(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			) as NodeListOf<HTMLElement>;

			const firstElement = focusableElements[0];
			const lastElement = focusableElements[focusableElements.length - 1];

			if (event.shiftKey && document.activeElement === firstElement) {
				event.preventDefault();
				lastElement?.focus();
			} else if (!event.shiftKey && document.activeElement === lastElement) {
				event.preventDefault();
				firstElement?.focus();
			}
		}
	};

	const handleOverlayClick = (event: MouseEvent) => {
		if (props.closeOnOverlayClick !== false && event.target === event.currentTarget) {
			props.onClose();
		}
	};

	createEffect(() => {
		if (props.isOpen && modalRef) {
			previousFocus = document.activeElement as HTMLElement;

			const focusableElements = modalRef.querySelectorAll(
				'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
			) as NodeListOf<HTMLElement>;

			if (focusableElements.length > 0) {
				focusableElements[0].focus();
			}

			document.addEventListener('keydown', handleKeyDown);
			document.body.style.overflow = 'hidden';
		} else {
			if (previousFocus) {
				previousFocus.focus();
			}
			document.removeEventListener('keydown', handleKeyDown);
			document.body.style.overflow = '';
		}
	});

	onCleanup(() => {
		document.removeEventListener('keydown', handleKeyDown);
		document.body.style.overflow = '';
		if (previousFocus) {
			previousFocus.focus();
		}
	});

	return (
		<Show when={props.isOpen}>
			<div
				class={`modal-overlay ${props.class || ''}`}
				onClick={handleOverlayClick}
				role="dialog"
				aria-modal="true"
			>
				<div
					ref={modalRef}
					class={`modal-content ${props.size || 'md'} ${props.loading ? 'loading' : ''}`}
					onClick={(e) => e.stopPropagation()}
				>
					<Show when={props.title || props.showCloseButton !== false}>
						<div class="modal-header">
							<Show when={props.title}>
								<Text
									type="subheading"
									size="lg"
									class="modal-title"
								>
									{props.title}
								</Text>
							</Show>
							<Show when={props.showCloseButton !== false}>
								<Button
									variant="ghost"
									size="sm"
									onClick={props.onClose}
									aria-label="Close modal"
								>
									X
								</Button>
							</Show>
						</div>
					</Show>

					<div class="modal-body">
						{props.children}
					</div>
				</div>
			</div>
		</Show>
	);
};

export default Modal;
