const { SitemapStream, streamToPromise } = require('sitemap');
const { createWriteStream } = require('fs');
const axios = require('axios');

(async () => {
    try {
        const API_BASE = 'https://campusfin.com/api';
        const FRONTEND_BASE = 'https://campusfin.com';

        console.log('🔄 Fetching data from API endpoints...');

        // 1. Fetch dynamic data from your Laravel API
        const [
            mcqsRes,
            categoriesRes,
            subcategoriesRes,
            childSubcategoriesRes,
            papersRes,
            jobsRes,
            jobYearsRes,
            productsRes
        ] = await Promise.all([
            axios.get(`${API_BASE}/mcqs?per_page=1000`),
            axios.get(`${API_BASE}/categories`),
            axios.get(`${API_BASE}/subcategories`),
            axios.get(`${API_BASE}/child-subcategories`),
            axios.get(`${API_BASE}/papers`),
            axios.get(`${API_BASE}/jobs`),
            axios.get(`${API_BASE}/jobyears`),
            axios.get(`${API_BASE}/all-products`)
        ]);

        console.log('✅ Data fetched successfully');

        // Handle responses based on your API structure
        const mcqs = mcqsRes.data.data || mcqsRes.data;
        const categories = categoriesRes.data;
        const subcategories = subcategoriesRes.data;
        const childSubcategories = childSubcategoriesRes.data;
        const papers = papersRes.data.data || papersRes.data;
        const jobs = jobsRes.data.data || jobsRes.data;
        const jobYears = jobYearsRes.data;
        const products = productsRes.data.products || productsRes.data;

        // 2. Create sitemap stream
        const sitemap = new SitemapStream({
            hostname: FRONTEND_BASE
        });

        const writeStream = createWriteStream('./public/sitemap.xml');
        sitemap.pipe(writeStream);

        console.log('📝 Generating sitemap...');

        // 3. Add static pages
        sitemap.write({ url: '/mcq/pakistan', changefreq: 'daily', priority: 1.0 });
        sitemap.write({ url: '/mcq/pakistan/papers', changefreq: 'monthly', priority: 0.8 });
        sitemap.write({ url: '/mcq/india', changefreq: 'monthly', priority: 0.8 });
        sitemap.write({ url: '/india/papers', changefreq: 'monthly', priority: 0.5 });
        sitemap.write({ url: 'about-us/index.html', changefreq: 'monthly', priority: 0.5 });
        sitemap.write({ url: '/mcq/pakistan/terms-conditions', changefreq: 'weekly', priority: 0.7 });
        sitemap.write({ url: '/mcq/pakistan/privacy-policy', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcq/pakistan/desclaimer-page', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcq/pakistan/most-important', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcq/pakistan/mcqscategories', changefreq: 'weekly', priority: 0.5 });
        sitemap.write({ url: '/mcq/pakistan/login', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcq/pakistan/register', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcq/pakistan/user', changefreq: 'weekly', priority: 0.6 });





        // 4. Add MCQs pages - only approved MCQs
        if (Array.isArray(mcqs)) {
            const approvedMcqs = mcqs.filter(mcq => mcq.status === 'approved');
            console.log(`📚 Adding ${approvedMcqs.length} approved MCQs`);

            approvedMcqs.forEach(mcq => {
                sitemap.write({
                    url: `/mcq/${mcq.id}`,
                    changefreq: 'weekly',
                    priority: 0.7,
                    lastmod: mcq.updated_at || mcq.created_at
                });
            });
        }

        // 5. Add categories
        if (Array.isArray(categories)) {
            console.log(`📂 Adding ${categories.length} categories`);
            categories.forEach(category => {
                sitemap.write({
                    url: `/category/${category.id}`,
                    changefreq: 'weekly',
                    priority: 0.6
                });
            });
        }

        // 6. Add subcategories
        if (Array.isArray(subcategories)) {
            console.log(`📁 Adding ${subcategories.length} subcategories`);
            subcategories.forEach(subcategory => {
                sitemap.write({
                    url: `/subcategory/${subcategory.id}`,
                    changefreq: 'weekly',
                    priority: 0.6
                });
            });
        }

        // 7. Add child subcategories
        if (Array.isArray(childSubcategories)) {
            console.log(`📘 Adding ${childSubcategories.length} child subcategories`);
            childSubcategories.forEach(childSub => {
                sitemap.write({
                    url: `/child-subcategory/${childSub.id}`,
                    changefreq: 'weekly',
                    priority: 0.5
                });
            });
        }

        // 8. Add papers
        if (Array.isArray(papers)) {
            console.log(`📄 Adding ${papers.length} papers`);
            papers.forEach(paper => {
                sitemap.write({
                    url: `/paper/${paper.id}`,
                    changefreq: 'monthly',
                    priority: 0.6
                });
            });
        }

        // 9. Add jobs
        if (Array.isArray(jobs)) {
            console.log(`💼 Adding ${jobs.length} jobs`);
            jobs.forEach(job => {
                sitemap.write({
                    url: `/job/${job.id}`,
                    changefreq: 'monthly',
                    priority: 0.6
                });
            });
        }

        // 10. Add job years
        if (Array.isArray(jobYears)) {
            console.log(`📅 Adding ${jobYears.length} job years`);
            jobYears.forEach(jobYear => {
                sitemap.write({
                    url: `/job-year/${jobYear.id}`,
                    changefreq: 'monthly',
                    priority: 0.5
                });
            });
        }

        // 11. Add products
        if (Array.isArray(products)) {
            const inStockProducts = products.filter(product => product.status === 'in_stock');
            console.log(`🛍️ Adding ${inStockProducts.length} products`);

            inStockProducts.forEach(product => {
                sitemap.write({
                    url: `/product/${product.id}`,
                    changefreq: 'weekly',
                    priority: 0.5
                });
            });
        }

        // 12. Add search and filter pages
        sitemap.write({ url: '/search', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/mcqs', changefreq: 'daily', priority: 0.8 });
        sitemap.write({ url: '/categories', changefreq: 'weekly', priority: 0.7 });
        sitemap.write({ url: '/papers', changefreq: 'weekly', priority: 0.6 });
        sitemap.write({ url: '/jobs', changefreq: 'weekly', priority: 0.6 });

        sitemap.end();
        await streamToPromise(writeStream);

        console.log('✅ sitemap.xml generated successfully in public folder');

        // Show final statistics
        console.log(`\n📊 Sitemap Statistics:
      - Static Pages: 15+
      - MCQs: ${Array.isArray(mcqs) ? mcqs.filter(m => m.status === 'approved').length : 0}
      - Categories: ${Array.isArray(categories) ? categories.length : 0}
      - Subcategories: ${Array.isArray(subcategories) ? subcategories.length : 0}
      - Child Subcategories: ${Array.isArray(childSubcategories) ? childSubcategories.length : 0}
      - Papers: ${Array.isArray(papers) ? papers.length : 0}
      - Jobs: ${Array.isArray(jobs) ? jobs.length : 0}
      - Job Years: ${Array.isArray(jobYears) ? jobYears.length : 0}
      - Products: ${Array.isArray(products) ? products.filter(p => p.status === 'in_stock').length : 0}
    `);

    } catch (error) {
        console.error('❌ Error generating sitemap:', error.message);

        if (error.response) {
            console.error(`🔍 API Response: ${error.response.status} - ${error.response.statusText}`);
            console.error(`📡 URL: ${error.response.config?.url}`);
        }

        console.log('🔧 Attempting to generate basic sitemap...');

        // Create a basic sitemap even if API calls fail
        try {
            const sitemap = new SitemapStream({
                hostname: 'https://campusfin.com'
            });
            const writeStream = createWriteStream('./public/sitemap.xml');
            sitemap.pipe(writeStream);

            // Add essential static pages only
            sitemap.write({ url: '/', changefreq: 'daily', priority: 1.0 });
            sitemap.write({ url: '/about', changefreq: 'monthly', priority: 0.8 });
            sitemap.write({ url: '/contact', changefreq: 'monthly', priority: 0.8 });
            sitemap.write({ url: '/login', changefreq: 'monthly', priority: 0.5 });
            sitemap.write({ url: '/register', changefreq: 'monthly', priority: 0.5 });
            sitemap.write({ url: '/mcqs', changefreq: 'daily', priority: 0.8 });
            sitemap.write({ url: '/categories', changefreq: 'weekly', priority: 0.7 });
            sitemap.write({ url: '/products', changefreq: 'weekly', priority: 0.6 });

            sitemap.end();
            await streamToPromise(writeStream);
            console.log('✅ Basic sitemap.xml generated as fallback');
        } catch (fallbackError) {
            console.error('❌ Failed to generate fallback sitemap:', fallbackError.message);
        }
    }
})();