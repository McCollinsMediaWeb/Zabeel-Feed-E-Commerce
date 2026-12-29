import * as migration_20261221_102424_initial from './20261221_102424_initial';
import * as migration_20261228_120000_cms_pages_faqs_goals from './20261228_120000_cms_pages_faqs_goals';
import * as migration_20261228_140000_product_specs from './20261228_140000_product_specs';
import * as migration_20261228_150000_footer_media_and_forms from './20261228_150000_footer_media_and_forms';
import * as migration_20261228_170000_native_localization from './20261228_170000_native_localization';

export const migrations = [
  {
    up: migration_20261221_102424_initial.up,
    down: migration_20261221_102424_initial.down,
    name: '20261221_102424_initial'
  },
  {
    up: migration_20261228_120000_cms_pages_faqs_goals.up,
    down: migration_20261228_120000_cms_pages_faqs_goals.down,
    name: '20261228_120000_cms_pages_faqs_goals'
  },
  {
    up: migration_20261228_140000_product_specs.up,
    down: migration_20261228_140000_product_specs.down,
    name: '20261228_140000_product_specs'
  },
  {
    up: migration_20261228_150000_footer_media_and_forms.up,
    down: migration_20261228_150000_footer_media_and_forms.down,
    name: '20261228_150000_footer_media_and_forms'
  },
  {
    up: migration_20261228_170000_native_localization.up,
    down: migration_20261228_170000_native_localization.down,
    name: '20261228_170000_native_localization'
  },
];
