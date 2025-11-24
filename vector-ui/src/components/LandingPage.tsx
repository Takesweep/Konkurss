import { createMemo, For } from "solid-js";
import { Subculture } from "@vector-shared/types";
import { SparkIcon } from "./icons/index.ts";
import Text from "./Text.tsx";
import Button from "./Button.tsx";
import "./LandingPage.css";

interface LandingPageProps {
	subcultures?: Record<string, Subculture>;
	onStart?: () => void;
}

function LandingPage(props: LandingPageProps) {
	const previewSubcultures = createMemo(() => {
		const all = Object.values(props.subcultures || {});
		return all.slice(0, 12);
	});

	return (
		<div class="landing-page">
			<header class="landing-header">
				<Text type="heading" size="3xl" gradient class="landing-heading">
					Who Are You Really?
				</Text>
				<Text type="body" size="lg" variant="secondary" class="sub-headline">
					Discover which subcultures find you attractive
				</Text>
			</header>

			<section class="subculture-previews">
				<div class="previews-grid">
					<For each={previewSubcultures()}>
						{(subculture, index) => (
							<div
								class="preview-card card-base card-hover"
								style={{ "--delay": `${index() * 100}ms` }}
							>
								<div class="card-visual"></div>
								<div class="card-content">
									<Text type="subheading" size="sm">{subculture.name}</Text>
									<Text type="caption" variant="secondary">{subculture.description}</Text>
								</div>
							</div>
						)}
					</For>
				</div>
			</section>

			<div class="action-area sticky-cta">
				<Button variant="primary" size="lg" onClick={props.onStart} rightIcon={<SparkIcon width="20" height="20" />}>
					Discover Yourself
				</Button>
			</div>

			<footer class="landing-footer">
				<Text type="caption">© 2025 Vector Attractiveness • All rights reserved</Text>
				<a href="#" class="privacy-link">Privacy Policy</a>
			</footer>
		</div>
	);
}

export default LandingPage;
