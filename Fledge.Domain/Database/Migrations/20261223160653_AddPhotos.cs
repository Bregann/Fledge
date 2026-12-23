using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261223160653_AddPhotos : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Photos",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                SightingId = table.Column<int>(type: "integer", nullable: false),
                Key = table.Column<Guid>(type: "uuid", nullable: false),
                AddedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Photos", x => x.Id);
                table.ForeignKey(
                    name: "FK_Photos_Sightings_SightingId",
                    column: x => x.SightingId,
                    principalTable: "Sightings",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Photos_Key",
            table: "Photos",
            column: "Key",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Photos_SightingId",
            table: "Photos",
            column: "SightingId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Photos");
    }
}
