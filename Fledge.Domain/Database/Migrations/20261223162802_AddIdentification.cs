using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fledge.Domain.Database.Migrations;

/// <inheritdoc />
public partial class _20261223162802_AddIdentification : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int[]>(
            name: "Actions",
            table: "Species",
            type: "integer[]",
            nullable: false,
            defaultValue: new int[0]);

        migrationBuilder.AddColumn<int[]>(
            name: "Colours",
            table: "Species",
            type: "integer[]",
            nullable: false,
            defaultValue: new int[0]);

        migrationBuilder.AddColumn<int[]>(
            name: "Places",
            table: "Species",
            type: "integer[]",
            nullable: false,
            defaultValue: new int[0]);

        migrationBuilder.AddColumn<int[]>(
            name: "Sizes",
            table: "Species",
            type: "integer[]",
            nullable: false,
            defaultValue: new int[0]);

        migrationBuilder.CreateTable(
            name: "UnsureSightings",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                TripId = table.Column<Guid>(type: "uuid", nullable: false),
                FoundAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                Size = table.Column<int>(type: "integer", nullable: true),
                Place = table.Column<int>(type: "integer", nullable: true),
                Action = table.Column<int>(type: "integer", nullable: true),
                Colours = table.Column<int[]>(type: "integer[]", nullable: false),
                Candidates = table.Column<List<string>>(type: "text[]", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UnsureSightings", x => x.Id);
                table.ForeignKey(
                    name: "FK_UnsureSightings_Trips_TripId",
                    column: x => x.TripId,
                    principalTable: "Trips",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_UnsureSightings_TripId",
            table: "UnsureSightings",
            column: "TripId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UnsureSightings");

        migrationBuilder.DropColumn(
            name: "Actions",
            table: "Species");

        migrationBuilder.DropColumn(
            name: "Colours",
            table: "Species");

        migrationBuilder.DropColumn(
            name: "Places",
            table: "Species");

        migrationBuilder.DropColumn(
            name: "Sizes",
            table: "Species");
    }
}
