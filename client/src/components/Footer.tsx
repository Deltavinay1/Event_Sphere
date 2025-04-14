import { Calendar } from "lucide-react";

function Footer() {
	return (
		<footer className="border-t py-12 bg-gray-50">
			<div className="container mx-auto px-4">
				<div className="grid grid-cols-2 md:grid-cols-4 gap-8">
					<div>
						<h3 className="font-bold mb-4">EventSphere</h3>
						<div className="flex items-center gap-2 mb-4">
							<Calendar className="h-5 w-5" />
							<span className="font-bold text-lg">EventSphere</span>
						</div>
						<p className="text-sm text-gray-500">
							Discover and book amazing events near you.
						</p>
					</div>
					<div>
						<h3 className="font-bold mb-4">Company</h3>
						<ul className="space-y-2 text-sm">
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									About Us
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Careers
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Blog
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Press
								</a>
							</li>
						</ul>
					</div>
					<div>
						<h3 className="font-bold mb-4">Resources</h3>
						<ul className="space-y-2 text-sm">
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Help Center
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Organizers
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Developers
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Sitemap
								</a>
							</li>
						</ul>
					</div>
					<div>
						<h3 className="font-bold mb-4">Legal</h3>
						<ul className="space-y-2 text-sm">
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Terms of Service
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Privacy Policy
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Cookie Policy
								</a>
							</li>
							<li>
								<a href="#" className="text-gray-500 hover:text-gray-900">
									Accessibility
								</a>
							</li>
						</ul>
					</div>
				</div>
				<div className="border-t mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center">
					<p className="text-sm text-gray-500">
						© {new Date().getFullYear()} EventHub. All rights reserved.
					</p>
					<div className="flex gap-4 mt-4 sm:mt-0">
						<a href="#" className="text-gray-500 hover:text-gray-900">
							<span className="sr-only">Twitter</span>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="h-5 w-5"
							>
								<path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
							</svg>
						</a>
						<a href="#" className="text-gray-500 hover:text-gray-900">
							<span className="sr-only">Facebook</span>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="h-5 w-5"
							>
								<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
							</svg>
						</a>
						<a href="#" className="text-gray-500 hover:text-gray-900">
							<span className="sr-only">Instagram</span>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="h-5 w-5"
							>
								<rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
								<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
								<line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
							</svg>
						</a>
						<a href="#" className="text-gray-500 hover:text-gray-900">
							<span className="sr-only">LinkedIn</span>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="h-5 w-5"
							>
								<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
								<rect width="4" height="12" x="2" y="9"></rect>
								<circle cx="4" cy="4" r="2"></circle>
							</svg>
						</a>
					</div>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
