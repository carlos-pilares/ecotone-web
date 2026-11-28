// https://www.sanity.io/docs/structure-builder-cheat-sheet
import {
  ActivityIcon,
  ArrowRightIcon,
  CogIcon,
  DocumentIcon,
  DocumentTextIcon,
  HomeIcon,
  BookIcon,
  ImageIcon,
  StarIcon,
} from '@sanity/icons'

import {apiVersion} from './env'

export const structure = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Settings')
        .icon(CogIcon)
        .id('settingsGroup')
        .child(
          S.list()
            .title('Settings')
            .items([
              S.listItem()
                .title('Header')
                .icon(CogIcon)
                .id('headerSettingsItem')
                .child(
                  S.document()
                    .schemaType('headerSettings')
                    .documentId('headerSettings')
                    .title('Header'),
                ),
              S.listItem()
                .title('Footer')
                .icon(CogIcon)
                .id('footerSettingsItem')
                .child(
                  S.document()
                    .schemaType('footerSettings')
                    .documentId('footerSettings')
                    .title('Footer'),
                ),
              S.listItem()
                .title('Site settings')
                .icon(CogIcon)
                .id('siteSettingsItem')
                .child(
                  S.document()
                    .schemaType('siteSettings')
                    .documentId('siteSettings')
                    .title('Site settings — brand & defaults'),
                ),
              S.listItem()
                .title('Announcement bar')
                .icon(DocumentTextIcon)
                .id('announcementBarSettingsItem')
                .child(
                  S.document()
                    .schemaType('announcementBarSettings')
                    .documentId('announcementBarSettings')
                    .title('Announcement bar'),
                ),
              S.listItem()
                .title('Booking modals')
                .icon(DocumentTextIcon)
                .id('bookingModalSettingsItem')
                .child(
                  S.document()
                    .schemaType('bookingModalSettings')
                    .documentId('bookingModalSettings')
                    .title('Plan journey & book experience copy'),
                ),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title('Pages')
        .icon(DocumentIcon)
        .id('pagesGroup')
        .child(
          S.list()
            .title('Pages')
            .items([
              S.listItem()
                .title('Home page')
                .icon(HomeIcon)
                .id('home')
                .child(
                  S.document()
                    .schemaType('homePage')
                    .documentId('homePage')
                    .title('Home page'),
                ),
              S.listItem()
                .title('Routes page')
                .icon(ArrowRightIcon)
                .id('routesPagePinned')
                .child(
                  S.document()
                    .schemaType('routesPage')
                    .documentId('routesPage')
                    .title('Routes · landing'),
                ),
              S.listItem()
                .title('About page')
                .icon(DocumentTextIcon)
                .id('aboutPagePinned')
                .child(
                  S.document()
                    .schemaType('aboutPage')
                    .documentId('aboutPage')
                    .title('About · landing'),
                ),
              S.listItem()
                .title('Lodge pages')
                .icon(DocumentTextIcon)
                .id('lodgePages')
                .child(
                  S.list()
                    .title('Lodge pages')
                    .items([
                      S.listItem()
                        .title('Soqtapata Lodge — landing')
                        .icon(DocumentTextIcon)
                        .id('lodgePageSoqtapataPinned')
                        .child(
                          S.documentList()
                            .id('lodgePage-soqtapata-shortcut')
                            .title('Soqtapata Lodge — landing')
                            .schemaType('lodgePage')
                            .apiVersion(apiVersion)
                            .filter('_type == "lodgePage" && _id == $docId')
                            .params({docId: 'lodgePage-soqtapata-lodge'}),
                        ),
                      S.divider(),
                      S.listItem()
                        .title('All lodge pages')
                        .icon(DocumentTextIcon)
                        .id('lodgePageListItem')
                        .child(
                          S.documentTypeList('lodgePage')
                            .id('lodgePageList')
                            .title('All lodge pages'),
                        ),
                    ]),
                ),
              S.listItem()
                .title('Experience landings (URLs)')
                .icon(DocumentTextIcon)
                .id('experiencePages')
                .child(
                  S.documentTypeList('experiencePage')
                    .id('experiencePageList')
                    .title('Landings: hero, SEO, orden de módulos, curación'),
                ),
              S.listItem()
                .title('Experience Detail Pages')
                .icon(DocumentTextIcon)
                .id('experienceDetailPages')
                .child(
                  S.documentTypeList('experienceDetailPage')
                    .id('experienceDetailPageList')
                    .title('Detailed itinerary pages (composition)'),
                ),
              S.listItem()
                .title('Journal')
                .icon(BookIcon)
                .id('journalInPages')
                .child(
                  S.list()
                    .title('Journal')
                    .items([
                      S.listItem()
                        .title('Journal index (/journal)')
                        .icon(DocumentTextIcon)
                        .id('journalPagePinned')
                        .child(
                          S.document()
                            .schemaType('journalPage')
                            .documentId('journalPage')
                            .title('Journal · landing copy & SEO'),
                        ),
                      S.listItem()
                        .title('Articles')
                        .icon(BookIcon)
                        .id('journalArticlesInPages')
                        .child(
                          S.documentTypeList('blogPost')
                            .id('journalArticleListPages')
                            .title('Journal articles'),
                        ),
                    ]),
                ),
            ]),
        ),
      S.divider(),
      S.listItem()
        .title('Content library')
        .icon(BookIcon)
        .id('libraryGroup')
        .child(
          S.list()
            .title('Content library')
            .items([
              S.listItem()
                .title('Learning Programmes')
                .icon(ActivityIcon)
                .id('learningProgrammes')
                .child(
                  S.documentTypeList('learningProgramme')
                    .id('learningProgrammeList')
                    .title('Experiential learning programmes'),
                ),
              S.listItem()
                .title('Experiences (contenido del programa)')
                .icon(ActivityIcon)
                .id('experiences')
                .child(
                  S.documentTypeList('experience')
                    .id('experienceList')
                    .title('Itinerario, medios, FAQ, términos, lodge ref… (fuente de verdad)'),
                ),
              S.listItem()
                .title('Promotions / Offers')
                .icon(DocumentTextIcon)
                .id('promotions')
                .child(
                  S.documentTypeList('promotion')
                    .id('promotionList')
                    .title('Commercial offers — pricing & legal copy'),
                ),
              S.listItem()
                .title('Tech products (fichas)')
                .icon(ImageIcon)
                .id('techProducts')
                .child(
                  S.documentTypeList('technologyProduct')
                    .id('techProductList')
                    .title('Nombres, textos, imágenes de producto'),
                ),
              S.listItem()
                .title('Photo Library')
                .icon(ImageIcon)
                .id('photoLibrary')
                .child(
                  S.documentTypeList('photoCollection')
                    .id('photoCollectionList')
                    .title('Photo Library'),
                ),
              S.listItem()
                .title('Reviews')
                .icon(StarIcon)
                .id('reviews')
                .child(
                  S.list()
                    .title('Reviews')
                    .items([
                      S.listItem()
                        .title('Individual reviews')
                        .icon(StarIcon)
                        .id('reviewDocuments')
                        .child(
                          S.documentTypeList('review')
                            .id('reviewList')
                            .title('Quotes, authors, experience link'),
                        ),
                      S.listItem()
                        .title('Global summary (site-wide)')
                        .icon(CogIcon)
                        .id('reviewsGlobalSummary')
                        .child(
                          S.document()
                            .schemaType('reviewsSettings')
                            .documentId('reviewsSettings')
                            .title('Rating, count, provider — used on every Reviews block'),
                        ),
                    ]),
                ),
              S.listItem()
                .title('Lodge knowledge center')
                .icon(HomeIcon)
                .id('lodges')
                .child(S.documentTypeList('lodge').title('Lodge knowledge center')),
              S.listItem()
                .title('Routes')
                .icon(ArrowRightIcon)
                .id('routes')
                .child(S.documentTypeList('route').title('Routes')),
              S.listItem()
                .title('Journal articles')
                .icon(BookIcon)
                .id('journalArticlesLibrary')
                .child(S.documentTypeList('blogPost').title('Journal articles (same as Pages → Journal)')),
              S.listItem()
                .title('Partners & certifications')
                .icon(ImageIcon)
                .id('partners')
                .child(S.documentTypeList('partner').title('Partners & certifications')),
              S.listItem()
                .title('Terms & Conditions')
                .icon(DocumentTextIcon)
                .id('termsConditionsSettingsItem')
                .child(
                  S.document()
                    .schemaType('termsConditionsSettings')
                    .documentId('termsConditionsSettings')
                    .title('Terms & Conditions'),
                ),
              S.listItem()
                .title('FAQs')
                .icon(DocumentTextIcon)
                .id('faqsSettingsItem')
                .child(
                  S.document()
                    .schemaType('faqsSettings')
                    .documentId('faqsSettings')
                    .title('FAQs'),
                ),
              S.listItem()
                .title('Traveller Guide')
                .icon(DocumentTextIcon)
                .id('travellerGuideSettingsItem')
                .child(
                  S.document()
                    .schemaType('travellerGuideSettings')
                    .documentId('travellerGuideSettings')
                    .title('Traveller Guide'),
                ),
            ]),
        ),
    ])
