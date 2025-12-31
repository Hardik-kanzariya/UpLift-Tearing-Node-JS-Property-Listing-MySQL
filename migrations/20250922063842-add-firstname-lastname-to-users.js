'use strict';

var dbm;
var type;
var seed;

exports.setup = function(options, seedLink) {
  dbm = options.dbmigrate;
  type = dbm.dataType;
  seed = seedLink;
};

exports.up = async function(db) {
  const columns = await db.describeTable('users');

  if (!columns.first_name) {
    await db.addColumn('users', 'first_name', { type: 'string', length: 255 });
  }

  if (!columns.last_name) {
    await db.addColumn('users', 'last_name', { type: 'string', length: 255 });
  }
};

exports.down = async function(db) {
  const columns = await db.describeTable('users');

  if (columns.first_name) {
    await db.removeColumn('users', 'first_name');
  }

  if (columns.last_name) {
    await db.removeColumn('users', 'last_name');
  }
};  

exports._meta = {
  "version": 1
};
