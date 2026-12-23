// Signs local release builds (gradlew assembleRelease) with the key in
// credentials/keystore.properties, so every APK can update the one before it.
// The credentials folder is git-ignored. Without it, release builds fall back
// to the debug key, as Expo does by default.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// overtime-release-signing';

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) return cfg;

    const releaseConfig = `
        release { ${MARKER}
            def propsFile = rootProject.file('../credentials/keystore.properties')
            if (propsFile.exists()) {
                def props = new Properties()
                propsFile.withInputStream { props.load(it) }
                storeFile rootProject.file('../credentials/' + props['storeFile'])
                storePassword props['storePassword']
                keyAlias props['keyAlias']
                keyPassword props['keyPassword']
            }
        }`;

    gradle = gradle.replace(/signingConfigs \{\n(\s+debug \{[\s\S]*?\n\s+\})/, (m) => `${m}${releaseConfig}`);
    gradle = gradle.replace(
      /(release \{\n(?:\s*\/\/.*\n)*\s*)signingConfig signingConfigs\.debug/,
      `$1signingConfig rootProject.file('../credentials/keystore.properties').exists() ? signingConfigs.release : signingConfigs.debug`,
    );
    cfg.modResults.contents = gradle;
    return cfg;
  });
};
