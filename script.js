// Select all elements we want to animate
const fadeElements = document.querySelectorAll('.fade');

// Function that checks elements’ visibility on scroll
function revealOnScroll() {
    fadeElements.forEach(el => {
        const elementPosition = el.getBoundingClientRect().top;
        const screenHeight = window.innerHeight - 100;

        if (elementPosition < screenHeight) {
            el.classList.add('show'); // add visible class when in view
        }
    });
}

// Trigger when scrolling
window.addEventListener('scroll', revealOnScroll);

// Trigger once on page load
revealOnScroll();


// 1. Setup Canvas and Frames Object
const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");

const frames = {
    currentIndex: 0,
    maxIndex: 360 
};

// 2. Function to draw a specific image frame to the canvas
function loadImage(index) {
    // Check if the requested index is valid (0 to 359)
    if (index >= 0 && index < frames.maxIndex && images[index]) {
        const img = images[index];
        
        // Set canvas dimensions to match the window
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Calculate scaling to make the image "cover" the canvas
        const scaleX = canvas.width / img.width;
        const scaleY = canvas.height / img.height;
        const scale = Math.max(scaleX, scaleY);

        const newwidth = img.width * scale;
        const newheight = img.height * scale;

        // Calculate offsets to center the image
        const offsetX = (canvas.width - newwidth) / 2;
        const offsetY = (canvas.height - newheight) / 2;

        context.clearRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = "high";
        context.imageSmoothingEnabled = true;
        context.drawImage(img, offsetX, offsetY, newwidth, newheight);
        
        frames.currentIndex = index;
    }
}

// 3. Preload all images
let imagesloaded = 0;
const images = [];

function preloadImage() {
    // Loop from 1 to 360
    for (var i = 1; i <= frames.maxIndex; i++) {
        
        const imageUrl = `./compress_images/${i.toString().padStart(3, "0")}.png`;

        const img = new Image();
        img.src = imageUrl;
        console.log(`Loading image: ${imageUrl}`); 

        img.onload = () => {
            imagesloaded++; 
            
            if (imagesloaded === frames.maxIndex) {
                // All images are loaded
                loadImage(frames.currentIndex); // Draw the first frame
                startAnimation(); // Setup GSAP
                console.log("All 360 images loaded successfully.");
            }
        };

        img.onerror = () => {
            console.error(`Failed to load image: ${imageUrl}`);
        };

        // Add to array by index (0-359)
        images[i - 1] = img; 
    }
}

// 4. Function to set up the GSAP ScrollTrigger animation
function startAnimation() {
    var tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".parent",      
            start: "top top",        
            end: "bottom bottom",    
            scrub: 2,                
            // markers: true, // Uncomment to debug
        }
    });

    tl.to(frames, {
        // Animate to the last index (359)
        currentIndex: frames.maxIndex - 1, 
        snap: "currentIndex", // Snaps to whole numbers
        ease: "none",
        onUpdate: function () {
            // Draw the corresponding image frame
            loadImage(Math.floor(frames.currentIndex));
        }
    });

    // --- NEW: RESPONSIVE RESIZE HANDLER ---
    // Redraw the canvas when the window is resized
    window.addEventListener('resize', () => {
        // Update canvas dimensions
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        // Redraw the *current* frame at the new size
        loadImage(frames.currentIndex);
    });
}

// 5. Start the image preloading process
preloadImage();
document.addEventListener("DOMContentLoaded", () => {
    const track = document.querySelector(".video-track");
    const slides = Array.from(track.children);
    const nextButton = document.getElementById("nextBtn");
    const prevButton = document.getElementById("prevBtn");

    // Total number of slides
    const slideCount = slides.length;
    let currentIndex = 0;

    /**
     * Moves the track to the target slide and handles video playback.
     * @param {number} targetIndex - The index of the slide to move to.
     */
    const moveToSlide = (targetIndex) => {
        // Pause all videos
        slides.forEach(slide => {
            slide.querySelector("video").pause();
        });

        // 1. Move the track
        const offset = targetIndex * -100; // e.g., slide 2 is -100%, slide 3 is -200%
        track.style.transform = `translateX(${offset}%)`;

        // 2. Play the new current video
        const currentVideo = slides[targetIndex].querySelector("video");
        // We use a .catch() in case the browser blocks autoplay
        currentVideo.play().catch(error => {
            console.warn("Video autoplay was blocked:", error);
        });

        // 3. Update the current index
        currentIndex = targetIndex;
    };

    // --- Button Event Listeners ---

    // Go to the next slide
    nextButton.addEventListener("click", () => {
        let newIndex = currentIndex + 1;
        if (newIndex >= slideCount) {
            newIndex = 0; // Wrap around to the first slide
        }
        moveToSlide(newIndex);
    });

    // Go to the previous slide
    prevButton.addEventListener("click", () => {
        let newIndex = currentIndex - 1;
        if (newIndex < 0) {
            newIndex = slideCount - 1; // Wrap around to the last slide
        }
        moveToSlide(newIndex);
    });

    // --- Initial Setup ---
    // Start by playing the first video
    moveToSlide(0);
});