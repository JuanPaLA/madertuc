<?php
/**
 * The base configuration for WordPress
 *
 * The wp-config.php creation script uses this file during the installation.
 * You don't have to use the website, you can copy this file to "wp-config.php"
 * and fill in the values.
 *
 * This file contains the following configurations:
 *
 * * Database settings
 * * Secret keys
 * * Database table prefix
 * * ABSPATH
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/
 *
 * @package WordPress
 */

// ** Database settings - You can get this info from your web host ** //
define( 'DB_NAME', 'wpdb' );
define( 'DB_USER', 'wpuser' );
define( 'DB_PASSWORD', 'wppass' );
define( 'DB_HOST', 'db:3306' );

/** Database charset to use in creating database tables. */
define( 'DB_CHARSET', 'utf8mb4' );

/** The database collate type. Don't change this if in doubt. */
define( 'DB_COLLATE', '' );

define('ENVIRONMENT', getenv('ENVIRONMENT') ?: 'PRODUCTION');

define('PUBLIC_URL', ENVIRONMENT === 'DEVELOPMENT'
	? 'http://localhost:8080'
	: 'http://34.201.100.139:8080/');


/**#@+
 * Authentication unique keys and salts.
 *
 * Change these to different unique phrases! You can generate these using
 * the {@link https://api.wordpress.org/secret-key/1.1/salt/ WordPress.org secret-key service}.
 *
 * You can change these at any point in time to invalidate all existing cookies.
 * This will force all users to have to log in again.
 *
 * @since 2.6.0
 */
define( 'AUTH_KEY',         'ZE_NpciQ.<!NL@@f%G4%p6e+B3-}J%kaWoeNHjN{IS#/mv=pTVY$!<mkYr7bx6+w' );
define( 'SECURE_AUTH_KEY',  '?4qPc/11uD!F6d Dsky8>%Zh(-pa?/fAL-JdCc_ q4@NmJrE 1YBNfw=l2N0pMb-' );
define( 'LOGGED_IN_KEY',    'oH}1!nakqi5y$2ROPEoJSpJ>el :,t;|}2nuX^/e;VI.oCxwIAs/4f>&#PKy>WUa' );
define( 'NONCE_KEY',        'Rd;c>D(f2/Rq5NLOl c TfDG#W?MrOR*>_6Kbp>D)V(U[kb((zX&WQYvK=%zAp(~' );
define( 'AUTH_SALT',        'uu+D^NG?kwh0tMUZm]+oI:D?sh(d_/qcT aCz-mOofSZ:SVEf85UPO88%{RbO;t3' );
define( 'SECURE_AUTH_SALT', '785WG98t%3GH~Y&jaxko*3=-]pfL/R4;<YmRHcbVFT,9Bq$_mq.8OtX*U^b8n%,s' );
define( 'LOGGED_IN_SALT',   'Jen6o!2_?D!bB;oYwG~<6h,)jCeixnI<jq>]s,Ybg!d)xqV0ppti+&{eD>!EF:0a' );
define( 'NONCE_SALT',       'UEP>>l?,Y7*_LK2vj,UVyvtLUDdR|DLfl4<Nm$gYvR8nBA<t_jM8WCuYzycra+8{' );

/**#@-*/

/**
 * WordPress database table prefix.
 *
 * You can have multiple installations in one database if you give each
 * a unique prefix. Only numbers, letters, and underscores please!
 *
 * At the installation time, database tables are created with the specified prefix.
 * Changing this value after WordPress is installed will make your site think
 * it has not been installed.
 *
 * @link https://developer.wordpress.org/advanced-administration/wordpress/wp-config/#table-prefix
 */
$table_prefix = 'wp_';

/**
 * For developers: WordPress debugging mode.
 *
 * Change this to true to enable the display of notices during development.
 * It is strongly recommended that plugin and theme developers use WP_DEBUG
 * in their development environments.
 *
 * For information on other constants that can be used for debugging,
 * visit the documentation.
 *
 * @link https://developer.wordpress.org/advanced-administration/debug/debug-wordpress/
 */

/* Add any custom values between this line and the "stop editing" line. */



/* That's all, stop editing! Happy publishing. */

/** Absolute path to the WordPress directory. */
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

/** Sets up WordPress vars and included files. */
require_once ABSPATH . 'wp-settings.php';

define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);
define('WP_DEBUG_DISPLAY', false);

